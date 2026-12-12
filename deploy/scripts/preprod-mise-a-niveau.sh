#!/usr/bin/env bash
# deploy/scripts/preprod-mise-a-niveau.sh
# Applique les nouvelles migrations du commit copié à une base de préproduction déjà remplie (répétition d'une mise à jour de production).
# Usage : bash deploy/scripts/preprod-mise-a-niveau.sh deploy/preprod/.env   (faire une sauvegarde.sh juste avant)

set -euo pipefail
. "$(dirname "$0")/lib-preprod.sh"
charger_config "${1:?usage : preprod-mise-a-niveau.sh <fichier .env>}"
: "${POSTGRES_PASSWORD:?}"

dc up -d --wait db

# ── Garde-fou : base déjà initialisée (sinon : preprod-init-base.sh) ──
NB_MIGRATIONS="$(dc exec -T db psql -U postgres -d sensolidaire -At -c \
  "SELECT count(*) FROM information_schema.tables WHERE table_name = '_prisma_migrations'")"
[ "$NB_MIGRATIONS" = "1" ] || erreur "base de $PREPROD_PROJECT non initialisée : utiliser preprod-init-base.sh"

AVANT="$(dc exec -T db psql -U postgres -d sensolidaire -At -c \
  "SELECT count(*) FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL")"
info "migrations appliquées avant : $AVANT ; dossier du commit : $(ls -d "$PREPROD_SRC"/backend/prisma/migrations/*/ | wc -l)"

# Mot de passe transmis par variable d'environnement (-e sans valeur), jamais dans la ligne de commande
# Sortie filtrée : aucune ligne contenant une adresse de connexion n'est affichée
if ! SORTIE="$(MIGRATE_DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/sensolidaire" \
      dc run --rm --no-deps -e MIGRATE_DATABASE_URL backend npx prisma migrate deploy 2>&1)"; then
  grep -v 'postgresql://' <<< "$SORTIE" || true
  erreur "migrations en échec : s'arrêter ; l'état d'avant est dans la sauvegarde prise juste avant (restaurable dans une instance vide)"
fi
grep -v 'postgresql://' <<< "$SORTIE" || true

APRES="$(dc exec -T db psql -U postgres -d sensolidaire -At -c \
  "SELECT count(*) FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL")"
info "migrations appliquées après : $APRES"
dc run --rm --no-deps backend npx prisma migrate status | grep -E "migrations found|up to date|not yet been applied|failed" || true
