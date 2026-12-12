#!/usr/bin/env bash
# deploy/scripts/restauration.sh
# Restaure une sauvegarde de sauvegarde.sh dans une instance VIDE (jamais par-dessus des données), puis la compare à l'inventaire de la sauvegarde.
# Usage : bash deploy/scripts/restauration.sh <dossier de sauvegarde> <fichier .env de l'instance cible>

set -euo pipefail
. "$(dirname "$0")/lib-preprod.sh"

SAUVEGARDE="$(cd "${1:?usage : restauration.sh <sauvegarde> <fichier .env cible>}" && pwd)"
charger_config "${2:?usage : restauration.sh <sauvegarde> <fichier .env cible>}"
: "${DB_OWNER_PASSWORD:?}" "${DB_APP_PASSWORD:?}"
DEBUT=$(date +%s)

# ── 0. Intégrité de la sauvegarde ──
info "0/6 contrôle des empreintes de la sauvegarde"
( cd "$SAUVEGARDE" && sha256sum --quiet -c SHA256SUMS ) || erreur "sauvegarde altérée ou incomplète : restauration refusée"
grep -E '^(projet|date|commit)=' "$SAUVEGARDE/MANIFESTE.txt"

# ── 1. Base cible démarrée et vide ──
info "1/6 base de l'instance cible $PREPROD_PROJECT"
dc up -d --wait db
NB_TABLES="$(psql_super -d sensolidaire -At -c "SELECT count(*) FROM pg_tables WHERE schemaname = 'public'")"
[ "$NB_TABLES" = "0" ] || erreur "la base cible contient déjà $NB_TABLES tables : restauration refusée (instance non vide)"

# ── 2. Comptes PostgreSQL : une sauvegarde de base ne les contient pas ──
# Mots de passe de l'instance cible, lus dans son environnement par \getenv (jamais affichés)
info "2/6 comptes sensolidaire_owner et sensolidaire_app"
printf '%s\n' \
  '\getenv owner_password DB_OWNER_PASSWORD' \
  '\getenv app_password DB_APP_PASSWORD' \
  "CREATE ROLE sensolidaire_owner WITH LOGIN PASSWORD :'owner_password';" \
  "CREATE ROLE sensolidaire_app   WITH LOGIN PASSWORD :'app_password';" \
  | dc exec -T -e DB_OWNER_PASSWORD -e DB_APP_PASSWORD db psql -X -q -v ON_ERROR_STOP=1 -U postgres -d sensolidaire

# ── 3. Structure, données, propriétaires et droits des tables ──
info "3/6 restauration de la base (pg_restore)"
dc exec -T db pg_restore -U postgres -d sensolidaire --exit-on-error < "$SAUVEGARDE/base.dump"
# Droits au niveau de la base : non contenus dans pg_dump, repris de roles.sql (A15)
psql_super -d sensolidaire -q -c "
  REVOKE CONNECT ON DATABASE sensolidaire FROM PUBLIC;
  GRANT CONNECT ON DATABASE sensolidaire TO sensolidaire_owner, sensolidaire_app;"

# ── 4. Fichiers envoyés ──
info "4/6 fichiers envoyés"
dc up -d --wait backend
NB_FICHIERS="$(dc exec -T backend sh -c 'find /app/public/uploads -type f ! -name .gitkeep | wc -l' | tr -d '\r ')"
[ "$NB_FICHIERS" = "0" ] || erreur "le dossier des fichiers de la cible n'est pas vide ($NB_FICHIERS fichiers)"
dc exec -T backend tar -xzf - -C /app/public/uploads < "$SAUVEGARDE/fichiers.tar.gz"

# ── 5. Comparaison avec l'inventaire de la sauvegarde ──
info "5/6 comparaison avec l'inventaire"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
inventaire_tables     psql_super -d sensolidaire > "$TMP/tables.tsv"
inventaire_migrations psql_super -d sensolidaire > "$TMP/migrations.txt"
inventaire_fichiers   dc exec -T backend /app/public/uploads > "$TMP/fichiers.sha256"

ECARTS=0
diff -u "$SAUVEGARDE/inventaire-tables.tsv"     "$TMP/tables.tsv"      && echo "   lignes par table : identiques ($(wc -l < "$TMP/tables.tsv") tables)" || ECARTS=1
diff -u "$SAUVEGARDE/inventaire-migrations.txt" "$TMP/migrations.txt"  && echo "   migrations : identiques ($(wc -l < "$TMP/migrations.txt"))"        || ECARTS=1
diff -u "$SAUVEGARDE/inventaire-fichiers.sha256" "$TMP/fichiers.sha256" && echo "   fichiers : identiques ($(wc -l < "$TMP/fichiers.sha256"), empreintes comprises)" || ECARTS=1

# Compteurs des identifiants : la prochaine ligne créée ne doit pas réutiliser un identifiant existant
psql_super -d sensolidaire -At -c "
  WITH colonnes AS (
    SELECT table_name, column_name,
           pg_get_serial_sequence(format('public.%I', table_name), column_name) AS seq
    FROM information_schema.columns
    WHERE table_schema = 'public' AND column_default LIKE 'nextval(%'
  )
  SELECT count(*) FROM colonnes c
  WHERE (xpath('/row/m/text()', query_to_xml(format('SELECT coalesce(max(%I), 0) AS m FROM public.%I', c.column_name, c.table_name), false, true, '')))[1]::text::bigint
        > coalesce((SELECT last_value FROM pg_sequences s WHERE format('%I.%I', s.schemaname, s.sequencename) = c.seq), 0)" > "$TMP/sequences.txt"
if [ "$(cat "$TMP/sequences.txt")" = "0" ]; then echo "   compteurs d'identifiants : cohérents"; else echo "   compteurs d'identifiants : $(cat "$TMP/sequences.txt") en retard"; ECARTS=1; fi

dc run --rm --no-deps backend npx prisma migrate status 2>/dev/null | grep -E "up to date|not yet been applied|failed" | sed 's/^/   prisma : /' || ECARTS=1

# ── 6. Site complet ──
info "6/6 démarrage du site et contrôles HTTP"
dc up -d --wait
BASE_URL="http://127.0.0.1:${PREPROD_HTTP_PORT:-8088}"
curl -sf -o /dev/null -w "   /api/health : %{http_code}\n" "$BASE_URL/api/health" || ECARTS=1
curl -sf -o /dev/null -w "   accueil     : %{http_code}\n" "$BASE_URL/" || ECARTS=1
PREMIER="$(grep -v '\.gitkeep' "$SAUVEGARDE/inventaire-fichiers.sha256" | head -1 | awk '{print $2}' | sed 's|^\./|/uploads/|')"
[ -z "$PREMIER" ] || curl -sf -o /dev/null -w "   fichier $PREMIER : %{http_code}\n" "$BASE_URL$PREMIER" || ECARTS=1

DUREE=$(( $(date +%s) - DEBUT ))
if [ "$ECARTS" = "0" ]; then
  info "RESTAURATION VALIDÉE en ${DUREE} s ($PREPROD_PROJECT, $BASE_URL)"
else
  erreur "restauration terminée AVEC ÉCARTS en ${DUREE} s : voir ci-dessus"
fi
