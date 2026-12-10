#!/usr/bin/env bash
# backend/scripts/reset-test-db.sh
# Crée ou recrée la base des tests d'intégration en local (Docker), puis la prépare (tâches 214, A16). Ne touche à aucune autre base.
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

# 0. Configuration contrôlée AVANT toute opération, par le même code que les tests (tests/setup/testEnv.js) :
#    format strict CLE=valeur, une seule déclaration, caractères sûrs. Sinon arrêt ici.
docker exec sensolidaire_backend node scripts/prepare-test-db.js --verifier-configuration

# Lit une variable déjà validée, sans charger les autres dans le terminal ni les afficher.
# Contrôle redondant volontaire : exactement une ligne CLE=valeur aux caractères sûrs,
# seul format où cette lecture et celle de dotenv donnent forcément la même valeur.
read_var() {
  local lines
  lines="$(grep -E "^$1=[A-Za-z0-9._~-]+$" "$ENV_FILE" || true)"
  if [ "$(printf '%s\n' "$lines" | grep -c .)" -ne 1 ] || [ "$(grep -cE "^[[:space:]]*(export[[:space:]]+)?$1[[:space:]]*=" "$ENV_FILE")" -ne 1 ]; then
    echo "backend/.env.test : $1 doit figurer une seule fois, sous la forme $1=valeur." >&2
    exit 1
  fi
  printf '%s' "${lines#*=}"
}

OWNER_PASSWORD="$(read_var TEST_DB_OWNER_PASSWORD)"
APP_PASSWORD="$(read_var TEST_DB_APP_PASSWORD)"

# 1. Comptes et base vide marquée « en préparation » (super-utilisateur, base d'administration "postgres"),
#    sous le verrou de l'environnement de test (A16) : refus immédiat si une autre session l'utilise.
docker compose exec -T postgres psql -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 \
  -v test_owner_password="$OWNER_PASSWORD" -v test_app_password="$APP_PASSWORD" \
  < backend/prisma/test-database.sql

# 2. Schéma, structure (migrations) et compte admin de test, sous le verrou, après vérification de la cible.
#    Entre les étapes 1 et 2, la base reste « en préparation » : les tests la refusent.
docker exec sensolidaire_backend npm run test:db:prepare
