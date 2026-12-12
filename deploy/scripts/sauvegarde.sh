#!/usr/bin/env bash
# deploy/scripts/sauvegarde.sh
# Sauvegarde complète d'une instance (préproduction, puis production) : base, fichiers envoyés, inventaire de contrôle, configuration sans secrets.
# Usage : bash deploy/scripts/sauvegarde.sh deploy/preprod/.env [dossier de destination]

set -euo pipefail
. "$(dirname "$0")/lib-preprod.sh"
charger_config "${1:?usage : sauvegarde.sh <fichier .env> [destination]}"

RACINE="${2:-$HOME/sensolidaire-sauvegardes}"
HORODATAGE="$(date +%Y-%m-%d_%H%M%S)"
DEST="$RACINE/$PREPROD_PROJECT/$HORODATAGE"

# Contient des données personnelles (témoignages, équipe) : dossier lisible par le seul propriétaire
umask 077
mkdir -p "$DEST"
info "sauvegarde de $PREPROD_PROJECT vers $DEST"

dc ps --status running --services | grep -qx db      || erreur "la base de $PREPROD_PROJECT n'est pas démarrée"
dc ps --status running --services | grep -qx backend || erreur "le backend de $PREPROD_PROJECT n'est pas démarré (accès aux fichiers envoyés)"

# ── 1. Base : format personnalisé de pg_dump (compressé, restauration sélective possible) ──
info "1/4 base de données (pg_dump)"
dc exec -T db pg_dump -U postgres -d sensolidaire -Fc > "$DEST/base.dump"
dc exec -T db pg_restore --list < "$DEST/base.dump" > /dev/null || erreur "sauvegarde de la base illisible"

# ── 2. Fichiers envoyés via le dashboard ──
info "2/4 fichiers envoyés (uploads)"
dc exec -T backend tar -czf - -C /app/public/uploads . > "$DEST/fichiers.tar.gz"
tar -tzf "$DEST/fichiers.tar.gz" > /dev/null || erreur "archive des fichiers illisible"

# ── 3. Inventaire : sert de référence pour vérifier une restauration ──
info "3/4 inventaire (lignes par table, migrations, empreintes des fichiers)"
inventaire_tables     psql_super -d sensolidaire > "$DEST/inventaire-tables.tsv"
inventaire_migrations psql_super -d sensolidaire > "$DEST/inventaire-migrations.txt"
inventaire_fichiers   dc exec -T backend /app/public/uploads > "$DEST/inventaire-fichiers.sha256"

# ── 4. Configuration SANS secrets : les fichiers .env sont conservés à part (A14) ──
info "4/4 configuration (sans secrets)"
mkdir -p "$DEST/configuration"
cp "$DEPLOY_DIR/preprod/compose.yml" "$DEPLOY_DIR/preprod/env.example" "$DEPLOY_DIR/nginx/site.conf" "$DEPLOY_DIR/nginx/redirections-wordpress.conf" "$DEST/configuration/"
{
  echo "projet=$PREPROD_PROJECT"
  echo "date=$HORODATAGE"
  echo "commit=$(cat "$PREPROD_SRC/COMMIT" 2>/dev/null || echo inconnu)"
  echo "postgres=$(dc exec -T db postgres --version | tr -d '\r')"
  echo "tables=$(wc -l < "$DEST/inventaire-tables.tsv")"
  echo "migrations=$(wc -l < "$DEST/inventaire-migrations.txt")"
  echo "fichiers=$(wc -l < "$DEST/inventaire-fichiers.sha256")"
} > "$DEST/MANIFESTE.txt"

# Empreintes de la sauvegarde elle-même : une copie altérée est détectée avant toute restauration
signer_sauvegarde "$DEST"

info "terminé : $(du -sh "$DEST" | cut -f1) dans $DEST"
cat "$DEST/MANIFESTE.txt"
