#!/usr/bin/env bash
# backend/scripts/reset-test-db.sh
# Crée ou recrée la base des tests d'intégration en local (Docker), puis la prépare (tâche 214). Ne touche à aucune autre base.
#
# Lancer depuis la racine du dépôt : bash backend/scripts/reset-test-db.sh
# Prérequis : conteneurs démarrés (docker compose up -d) et backend/.env.test rempli.

set -euo pipefail

# Racine du dépôt, quel que soit le dossier d'où le script est lancé
cd "$(dirname "$0")/../.."

ENV_FILE="backend/.env.test"
if [ ! -f "$ENV_FILE" ]; then
  echo "backend/.env.test absent : copiez backend/.env.test.example (voir backend/README.md, section Tests)." >&2
  exit 1
fi

# Lit une seule variable du fichier, sans charger les autres dans le terminal ni les afficher
read_var() {
  grep -E "^$1=" "$ENV_FILE" | tail -n 1 | cut -d= -f2-
}

OWNER_PASSWORD="$(read_var TEST_DB_OWNER_PASSWORD)"
APP_PASSWORD="$(read_var TEST_DB_APP_PASSWORD)"
if [ -z "$OWNER_PASSWORD" ] || [ -z "$APP_PASSWORD" ]; then
  echo "Mots de passe de test absents dans backend/.env.test." >&2
  exit 1
fi

# 1. Comptes et base vide (super-utilisateur, base d'administration "postgres")
docker compose exec -T postgres psql -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 \
  -v test_owner_password="$OWNER_PASSWORD" -v test_app_password="$APP_PASSWORD" \
  < backend/prisma/test-database.sql

# 2. Structure (migrations) et compte admin de test, après vérification de la cible
docker exec sensolidaire_backend npm run test:db:prepare
