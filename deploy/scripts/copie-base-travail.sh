#!/usr/bin/env bash
# deploy/scripts/copie-base-travail.sh
# Copie en LECTURE SEULE la base et les fichiers du dashboard de travail (Docker de développement), au format de sauvegarde.sh, pour la restaurer dans une instance isolée (transfert 141).
# Usage : bash deploy/scripts/copie-base-travail.sh [dossier de destination]
# Refuse si les migrations de la base de travail diffèrent de celles du commit candidat (copie courante de preprod-snapshot.sh).

set -euo pipefail
. "$(dirname "$0")/lib-preprod.sh"

# Conteneurs du développement : seulement lus (pg_dump, tar, sha256sum), jamais modifiés ni arrêtés
DEV_DB="${DEV_DB:-sensolidaire_db}"
DEV_BACKEND="${DEV_BACKEND:-sensolidaire_backend}"
SRC="${PREPROD_SRC:-$PREPROD_HOME/source/courant}"
[ -f "$SRC/COMMIT" ] || erreur "aucune copie de commit candidat : lancer d'abord deploy/scripts/preprod-snapshot.sh <commit>"

RACINE="${1:-$HOME/sensolidaire-sauvegardes}"
HORODATAGE="$(date +%Y-%m-%d_%H%M%S)"
DEST="$RACINE/base-de-travail/$HORODATAGE"
umask 077
mkdir -p "$DEST"

psql_dev() { docker exec -i "$DEV_DB" psql -X -v ON_ERROR_STOP=1 -U postgres -d sensolidaire "$@"; }

# ── 0. Garde-fou : historique des migrations identique à celui du commit candidat ──
info "0/4 comparaison des migrations avec le commit candidat $(cut -c1-12 "$SRC/COMMIT")"
inventaire_migrations psql_dev > "$DEST/inventaire-migrations.txt"
find "$SRC/backend/prisma/migrations" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort > "$DEST/migrations-candidat.txt"
if ! diff -u "$DEST/migrations-candidat.txt" "$DEST/inventaire-migrations.txt"; then
  rm -rf "$DEST"
  erreur "la base de travail et le commit candidat n'ont pas les mêmes migrations (dérive 211 ou migration à appliquer) : copie refusée"
fi

# ── 1. Base ──
info "1/4 base de travail (pg_dump, lecture seule)"
docker exec "$DEV_DB" pg_dump -U postgres -d sensolidaire -Fc > "$DEST/base.dump"
docker exec -i "$DEV_DB" pg_restore --list < "$DEST/base.dump" > /dev/null || erreur "copie de la base illisible"

# ── 2. Fichiers envoyés ──
info "2/4 fichiers envoyés"
docker exec "$DEV_BACKEND" tar -czf - -C /app/public/uploads . > "$DEST/fichiers.tar.gz"

# ── 3. Inventaire ──
info "3/4 inventaire"
inventaire_tables   psql_dev > "$DEST/inventaire-tables.tsv"
inventaire_fichiers docker exec "$DEV_BACKEND" /app/public/uploads > "$DEST/inventaire-fichiers.sha256"
# Liens restant vers l'ancien site WordPress : doivent être à 0 avant la bascule (Bloc F, 195 à 197)
psql_dev -At -F $'\t' -c "
  SELECT c.table_name || '.' || c.column_name,
         (xpath('/row/n/text()', query_to_xml(format('SELECT count(*) AS n FROM public.%I WHERE %I ~* %L',
           c.table_name, c.column_name, '(sensolidaire\.org/wp-content|sensolidaire\.org/[a-z0-9-]+/?$)'), false, true, '')))[1]::text
  FROM information_schema.columns c
  WHERE c.table_schema = 'public' AND c.data_type IN ('text', 'character varying')" \
  | awk -F'\t' '$2 > 0' > "$DEST/liens-wordpress.tsv"

# ── 4. Manifeste ──
{
  echo "projet=base-de-travail"
  echo "date=$HORODATAGE"
  echo "commit=$(cat "$SRC/COMMIT")"
  echo "postgres=$(docker exec "$DEV_DB" postgres --version)"
  echo "tables=$(wc -l < "$DEST/inventaire-tables.tsv")"
  echo "migrations=$(wc -l < "$DEST/inventaire-migrations.txt")"
  echo "fichiers=$(wc -l < "$DEST/inventaire-fichiers.sha256")"
  echo "liens_wordpress=$(awk -F'\t' '{s+=$2} END {print s+0}' "$DEST/liens-wordpress.tsv")"
} > "$DEST/MANIFESTE.txt"
signer_sauvegarde "$DEST"

info "copie terminée : $DEST"
cat "$DEST/MANIFESTE.txt"
[ -s "$DEST/liens-wordpress.tsv" ] && { echo "Liens encore dirigés vers WordPress :"; cat "$DEST/liens-wordpress.tsv"; } || true
