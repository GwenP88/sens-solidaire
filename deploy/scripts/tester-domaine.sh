#!/usr/bin/env bash
# deploy/scripts/tester-domaine.sh
# Vérifie la redirection vers https://www.sensolidaire.org : un seul saut, chemin et paramètres conservés (D11).
#
# Usage :
#   bash deploy/scripts/tester-domaine.sh local    # avant la bascule : Nginx jetable sur le poste, certificat auto-signé
#   bash deploy/scripts/tester-domaine.sh public   # après la bascule : le vrai domaine (lecture seule, requêtes GET)
#
# En local, aucune requête ne sort du poste : les noms sensolidaire.org et www sont résolus vers 127.0.0.1 par curl.

set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib-preprod.sh"

MODE="${1:-}"
case "$MODE" in local|public) ;; *) erreur "usage : $0 local|public" ;; esac

APEX=sensolidaire.org
WWW=www.sensolidaire.org
CIBLE="https://$WWW"
PORT_HTTP=18080
PORT_HTTPS=18443
CONTENEUR=sensolidaire-test-domaine

# ── Options de curl selon le mode ───────────────────────────────────────────
# En local : noms résolus vers le Nginx jetable, ports de test, certificat auto-signé accepté (-k).
CURL_LOCAL=()
url_test() {   # url_test <schéma> <hôte> <chemin> → adresse à interroger
  local schema="$1" hote="$2" chemin="$3"
  if [ "$MODE" = local ]; then
    local port=$PORT_HTTP; [ "$schema" = https ] && port=$PORT_HTTPS
    echo "$schema://$hote:$port$chemin"
  else
    echo "$schema://$hote$chemin"
  fi
}

# ── Préparation du Nginx jetable (mode local) ───────────────────────────────
if [ "$MODE" = local ]; then
  ENV_PREPROD="$DEPLOY_DIR/preprod/.env"
  charger_config "$ENV_PREPROD"
  IMAGE="${PREPROD_PROJECT}-web:${PREPROD_TAG:-local}"
  docker image inspect "$IMAGE" > /dev/null 2>&1 || erreur "image $IMAGE absente : construire la préproduction d'abord"
  ss -ltn | grep -qE ":($PORT_HTTP|$PORT_HTTPS)\b" && erreur "port $PORT_HTTP ou $PORT_HTTPS déjà utilisé"

  TMP="$(mktemp -d)"
  trap 'docker rm -f "$CONTENEUR" > /dev/null 2>&1 || true; rm -rf "$TMP"' EXIT
  mkdir -p "$TMP/conf.d" "$TMP/certificats"

  info "certificat auto-signé pour $APEX et $WWW (jetable)"
  openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=$APEX" \
    -addext "subjectAltName=DNS:$APEX,DNS:$WWW" \
    -keyout "$TMP/certificats/privkey.pem" -out "$TMP/certificats/fullchain.pem" 2> /dev/null

  cp "$DEPLOY_DIR/nginx/redirections-wordpress.conf" "$TMP/conf.d/00-redirections-wordpress.conf"
  cp "$DEPLOY_DIR/nginx/domaine-production.conf" "$TMP/conf.d/10-domaine-production.conf"
  # Remplaçant du site www (en production : site.conf en HTTPS) ; il reprend la règle WordPress de site.conf
  cat > "$TMP/conf.d/20-www-test.conf" <<EOF
server {
    listen 443 ssl;
    server_name $WWW;
    ssl_certificate     /etc/nginx/certificats/fullchain.pem;
    ssl_certificate_key /etc/nginx/certificats/privkey.pem;
    absolute_redirect off;
    if (\$redirection_wordpress) { return 301 \$redirection_wordpress\$is_args\$args; }
    location / { return 200 "site www\n"; }
}
EOF
  chmod -R a+rX "$TMP"

  info "démarrage du Nginx jetable ($IMAGE)"
  docker run -d --rm --name "$CONTENEUR" \
    -p "127.0.0.1:$PORT_HTTP:80" -p "127.0.0.1:$PORT_HTTPS:443" \
    -v "$TMP/conf.d:/etc/nginx/conf.d:ro" -v "$TMP/certificats:/etc/nginx/certificats:ro" \
    "$IMAGE" > /dev/null
  sleep 1
  docker exec "$CONTENEUR" nginx -t 2>&1 | tail -1

  CURL_LOCAL=(-k
    --resolve "$APEX:$PORT_HTTP:127.0.0.1" --resolve "$APEX:$PORT_HTTPS:127.0.0.1"
    --resolve "$WWW:$PORT_HTTP:127.0.0.1"  --resolve "$WWW:$PORT_HTTPS:127.0.0.1")
fi

# ── Contrôle d'une adresse ──────────────────────────────────────────────────
ECARTS=0
NB=0
# verifier <schéma> <hôte> <chemin> <Location attendue, ou « 200 » si aucune redirection n'est attendue>
verifier() {
  local schema="$1" hote="$2" chemin="$3" attendu="$4" url code location
  NB=$((NB + 1))
  url="$(url_test "$schema" "$hote" "$chemin")"
  read -r code location < <(curl -s -o /dev/null "${CURL_LOCAL[@]}" -w '%{http_code} %{redirect_url}\n' "$url")
  if [ "$attendu" = 200 ]; then
    if [ "$code" = 200 ]; then echo "OK    $schema://$hote$chemin → 200"
    else echo "ÉCART $schema://$hote$chemin → $code $location (attendu 200)"; ECARTS=$((ECARTS + 1)); fi
    return
  fi
  if [ "$code" != 301 ] || [ "$location" != "$attendu" ]; then
    echo "ÉCART $schema://$hote$chemin → $code $location (attendu 301 $attendu)"; ECARTS=$((ECARTS + 1)); return
  fi
  # Un seul saut : l'adresse d'arrivée répond elle-même 200, sans nouvelle redirection
  local chemin_final code_final
  chemin_final="${location#"$CIBLE"}"
  code_final="$(curl -s -o /dev/null "${CURL_LOCAL[@]}" -w '%{http_code}' "$(url_test https "$WWW" "$chemin_final")")"
  if [ "$code_final" = 200 ]; then echo "OK    $schema://$hote$chemin → $location (un saut)"
  else echo "ÉCART $schema://$hote$chemin → $location, qui répond $code_final"; ECARTS=$((ECARTS + 1)); fi
}

info "contrôles ($MODE)"
P='/missions?ref=test&page=2'
verifier http  "$APEX" "$P"  "$CIBLE$P"
verifier http  "$WWW"  "$P"  "$CIBLE$P"
verifier https "$APEX" "$P"  "$CIBLE$P"
verifier http  "$APEX" "/"   "$CIBLE/"
verifier https "$APEX" "/"   "$CIBLE/"
verifier https "$APEX" "/en/missions" "$CIBLE/en/missions"
verifier http  "$APEX" "/m%C3%A9dias?q=%C3%A9t%C3%A9" "$CIBLE/m%C3%A9dias?q=%C3%A9t%C3%A9"
# Ancienne adresse WordPress : directement la nouvelle page, même depuis le domaine sans www
verifier http  "$APEX" "/les-missions/"                 "$CIBLE/missions"
verifier https "$APEX" "/les-missions/?utm_source=lettre" "$CIBLE/missions?utm_source=lettre"
verifier http  "$WWW"  "/notre-association/"            "$CIBLE/a-propos"
# Le domaine de référence lui-même ne redirige pas
verifier https "$WWW"  "$P" 200

if [ "$MODE" = local ]; then
  # Le renouvellement du certificat reste joignable en HTTP (pas de redirection)
  NB=$((NB + 1))
  code="$(curl -s -o /dev/null "${CURL_LOCAL[@]}" -w '%{http_code}' "$(url_test http "$APEX" /.well-known/acme-challenge/essai)")"
  if [ "$code" = 404 ]; then echo "OK    http://$APEX/.well-known/acme-challenge/… → 404 sans redirection"
  else echo "ÉCART http://$APEX/.well-known/acme-challenge/… → $code (attendu 404)"; ECARTS=$((ECARTS + 1)); fi
fi

echo "-- $NB contrôles, $ECARTS écart(s)"
[ "$ECARTS" -eq 0 ]
