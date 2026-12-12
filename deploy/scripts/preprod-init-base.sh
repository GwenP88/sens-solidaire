#!/usr/bin/env bash
# deploy/scripts/preprod-init-base.sh
# Prépare une base VIDE comme au déploiement : migrations, puis 2 comptes (roles.sql), puis compte administrateur. Refuse une base déjà remplie.
# Usage : bash deploy/scripts/preprod-init-base.sh deploy/preprod/.env

set -euo pipefail
. "$(dirname "$0")/lib-preprod.sh"
charger_config "${1:?usage : preprod-init-base.sh <fichier .env>}"

: "${POSTGRES_PASSWORD:?}" "${DB_OWNER_PASSWORD:?}" "${DB_APP_PASSWORD:?}" "${ADMIN_PASSWORD:?ADMIN_PASSWORD manquant}"

info "démarrage de la base du projet $PREPROD_PROJECT"
dc up -d --wait db

# ── Garde-fou : la base doit être vide (aucune table dans public) ──
NB_TABLES="$(psql_super -d sensolidaire -At -c "SELECT count(*) FROM pg_tables WHERE schemaname = 'public'")"
[ "$NB_TABLES" = "0" ] || erreur "la base de $PREPROD_PROJECT contient déjà $NB_TABLES tables : initialisation refusée"

# ── 1. Structure : migrations versionnées, comme dans la CI ──
# Mot de passe transmis par variable d'environnement (-e sans valeur), jamais dans la ligne de commande
info "1/3 migrations (prisma migrate deploy)"
MIGRATE_DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/sensolidaire" \
  dc run --rm --no-deps -e MIGRATE_DATABASE_URL backend npx prisma migrate deploy

# ── 2. Comptes PostgreSQL : roles.sql du commit construit ──
# \getenv lit les mots de passe dans l'environnement du conteneur : ils n'apparaissent ni dans les arguments, ni dans les journaux
info "2/3 comptes sensolidaire_owner et sensolidaire_app (roles.sql)"
{
  printf '\\getenv owner_password DB_OWNER_PASSWORD\n\\getenv app_password DB_APP_PASSWORD\n'
  cat "$PREPROD_SRC/backend/prisma/roles.sql"
} | dc exec -T -e DB_OWNER_PASSWORD -e DB_APP_PASSWORD db psql -X -q -v ON_ERROR_STOP=1 -U postgres -d sensolidaire

# ── 3. Compte administrateur : le seed affiche encore le mot de passe (tâche 207), sa sortie est donc masquée ──
info "3/3 compte administrateur (seed, sortie masquée)"
dc run --rm --no-deps -e ADMIN_PASSWORD backend node prisma/seed.js > /dev/null

info "état des migrations :"
dc run --rm --no-deps backend npx prisma migrate status | grep -E "migrations found|up to date|not yet been applied|failed" || true
info "base prête"
