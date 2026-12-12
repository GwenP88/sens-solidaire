#!/usr/bin/env bash
# deploy/scripts/verifier-redirections.sh
# Vérifie chaque redirection active de redirections-wordpress.conf : un seul saut 301, vers la destination prévue, qui répond 200.
# Usage : bash deploy/scripts/verifier-redirections.sh [adresse du site, défaut http://127.0.0.1:8088]

set -euo pipefail
SITE="${1:-http://127.0.0.1:8088}"
TABLE="$(cd "$(dirname "$0")/.." && pwd)/nginx/redirections-wordpress.conf"
OK=0; KO=0

# Lignes actives uniquement : « ~*^/ancienne/?$   /destination; »
while read -r motif destination; do
  ancienne="$(echo "$motif" | sed -E 's/^~\*\^//; s/\/\?\$$/\//; s/\$$//')"
  destination="${destination%;}"
  lu="$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$SITE$ancienne")"
  code="${lu%% *}"; cible="${lu#* }"; cible="${cible#"$SITE"}"
  final="$(curl -s -o /dev/null -w '%{http_code}' "$SITE$destination")"
  if [ "$code" = "301" ] && [ "$cible" = "$destination" ] && [ "$final" = "200" ]; then
    OK=$((OK + 1))
  else
    KO=$((KO + 1)); echo "ÉCART  $ancienne -> $code $cible (attendu 301 $destination, destination : $final)"
  fi
done < <(grep -E '^\s*~\*\^/' "$TABLE" | awk '{print $1, $2}')

echo "redirections vérifiées : $OK conformes, $KO en écart ($SITE)"
[ "$KO" = "0" ]
