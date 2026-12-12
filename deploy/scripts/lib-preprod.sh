#!/usr/bin/env bash
# deploy/scripts/lib-preprod.sh
# Fonctions communes aux scripts de préproduction : chargement de la configuration, garde-fous, appel de Docker Compose.

set -euo pipefail

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PREPROD_DEPLOY_DIR="$DEPLOY_DIR"
COMPOSE_FILE_PREPROD="$DEPLOY_DIR/preprod/compose.yml"

# Copies propres des commits construits (hors dépôt)
PREPROD_HOME="${PREPROD_HOME:-$HOME/sensolidaire-preprod}"

# Configuration Docker propre à la préproduction : ~/.docker/config.json garde « credsStore: desktop.exe »
# (reste de Docker Desktop), qui bloque le téléchargement des images publiques depuis WSL.
# Les images utilisées sont publiques : aucune identification n'est nécessaire.
export DOCKER_CONFIG="$PREPROD_HOME/docker-config"
if [ ! -f "$DOCKER_CONFIG/config.json" ]; then
  mkdir -p "$DOCKER_CONFIG"
  echo '{}' > "$DOCKER_CONFIG/config.json"
fi

erreur() { echo "ERREUR : $*" >&2; exit 1; }
info()   { echo "-- $*"; }

# ── charger_config <fichier .env> ────────────────────────────────────────────
# Lit le fichier sans l'afficher, vérifie son format et refuse toute cible de développement.
charger_config() {
  local fichier="$1"
  [ -f "$fichier" ] || erreur "fichier de configuration introuvable : $fichier"
  # Format strict CLE=valeur, sans guillemets ni espaces (même règle que backend/.env.test)
  if grep -vE '^(#.*|[A-Z0-9_]+=[^"'"'"' ]*|)$' "$fichier" > /dev/null; then
    erreur "format invalide dans $fichier (attendu : CLE=valeur, sans guillemets ni espaces)"
  fi
  set -a
  # shellcheck disable=SC1090
  . "$fichier"
  set +a
  export ENV_FILE_PREPROD="$fichier"

  : "${PREPROD_PROJECT:?PREPROD_PROJECT manquant}"
  # Garde-fou : le projet Compose du développement s'appelle « sens-solidaire »
  case "$PREPROD_PROJECT" in
    sens-solidaire|sensolidaire|sens_solidaire) erreur "le nom de projet $PREPROD_PROJECT est celui du développement : refusé" ;;
  esac
  case "${PREPROD_HTTP_PORT:-8088}" in
    5173|4173|3001|3000|5432|5555) erreur "le port ${PREPROD_HTTP_PORT} est utilisé par le développement : refusé" ;;
  esac

  export PREPROD_SRC="${PREPROD_SRC:-$PREPROD_HOME/source/courant}"
  # La version construite est notée par la copie (fichier COMMIT écrit par preprod-snapshot.sh)
  if [ -f "$PREPROD_SRC/COMMIT" ]; then
    PREPROD_TAG="$(cut -c1-12 "$PREPROD_SRC/COMMIT")"
    export PREPROD_TAG
  fi
}

# ── dc <arguments docker compose> ────────────────────────────────────────────
dc() {
  docker compose -f "$COMPOSE_FILE_PREPROD" --env-file "$ENV_FILE_PREPROD" "$@"
}

# ── psql_super <arguments psql> : psql en super-utilisateur dans le conteneur de la base ──
psql_super() {
  dc exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres "$@"
}

# ── Inventaire de contrôle (sauvegarde, restauration, copie de la base de travail) ──
# Chaque fonction reçoit la commande psql à utiliser (ex. psql_super -d sensolidaire) et écrit sur la sortie standard.
SQL_INVENTAIRE_TABLES="
  SELECT table_name,
         (xpath('/row/c/text()', query_to_xml(format('SELECT count(*) AS c FROM public.%I', table_name), false, true, '')))[1]::text
  FROM information_schema.tables
  WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
  ORDER BY table_name"
SQL_INVENTAIRE_MIGRATIONS="
  SELECT migration_name FROM _prisma_migrations
  WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name"

inventaire_tables()     { "$@" -At -F $'\t' -c "$SQL_INVENTAIRE_TABLES"; }
inventaire_migrations() { "$@" -At -c "$SQL_INVENTAIRE_MIGRATIONS"; }
# Empreintes des fichiers d'un dossier, dans un conteneur : inventaire_fichiers <commande exec> <dossier>
inventaire_fichiers()   { local dossier="${*: -1}"; "${@:1:$#-1}" sh -c "cd '$dossier' && find . -type f -exec sha256sum {} + | sort -k2"; }

# Empreintes de tous les fichiers d'un dossier de sauvegarde
signer_sauvegarde() { ( cd "$1" && find . -type f ! -name SHA256SUMS -exec sha256sum {} + | sort -k2 > SHA256SUMS ); }
