#!/usr/bin/env bash
# deploy/scripts/preprod-snapshot.sh
# Extrait une copie propre d'un commit (git archive) hors du dépôt : la préproduction construit une version identifiée, jamais le dossier de travail.
# Usage : bash deploy/scripts/preprod-snapshot.sh [commit ou branche, défaut : HEAD]

set -euo pipefail
. "$(dirname "$0")/lib-preprod.sh"

REF="${1:-HEAD}"
REPO_DIR="$(cd "$DEPLOY_DIR/.." && pwd)"

SHA="$(git -C "$REPO_DIR" rev-parse --verify "$REF^{commit}")" || erreur "commit introuvable : $REF"
CIBLE="$PREPROD_HOME/source/$SHA"

if [ -d "$CIBLE" ]; then
  info "copie déjà présente : $CIBLE"
else
  mkdir -p "$CIBLE"
  # Seuls les fichiers versionnés du commit : ni .env, ni node_modules, ni fichiers envoyés, ni travail en cours
  git -C "$REPO_DIR" archive "$SHA" | tar -x -C "$CIBLE"
  echo "$SHA" > "$CIBLE/COMMIT"
  info "copie créée : $CIBLE"
fi

ln -sfn "$CIBLE" "$PREPROD_HOME/source/courant"
info "version courante de la préproduction : $SHA ($(git -C "$REPO_DIR" log -1 --format=%s "$SHA"))"
