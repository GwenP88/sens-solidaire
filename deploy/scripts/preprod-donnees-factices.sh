#!/usr/bin/env bash
# deploy/scripts/preprod-donnees-factices.sh
# Remplit la préproduction avec quelques contenus FACTICES (préfixe « [FACTICE] ») et 2 fichiers envoyés via l'API, pour tester sauvegarde et restauration.
# Usage : bash deploy/scripts/preprod-donnees-factices.sh deploy/preprod/.env

set -euo pipefail
. "$(dirname "$0")/lib-preprod.sh"
charger_config "${1:?usage : preprod-donnees-factices.sh <fichier .env>}"
: "${ADMIN_PASSWORD:?}" "${PUBLIC_URL:?}"

# Garde-fou : jamais sur une base qui contient de vrais contenus
REELS="$(psql_super -d sensolidaire -At -c "SELECT count(*) FROM \"Location\" WHERE name NOT LIKE '[FACTICE]%'")"
[ "$REELS" = "0" ] || erreur "la base contient $REELS lieux non factices : refusé"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
API="http://127.0.0.1:${PREPROD_HTTP_PORT:-8088}/api"

# ── 1. Connexion au dashboard par l'API (mot de passe lu dans la configuration, jamais affiché) ──
info "connexion du compte administrateur"
jq -n --arg p "$ADMIN_PASSWORD" '{email: "admin@sensolidaire.org", password: $p}' > "$TMP/login.json"
TOKEN="$(curl -sf -H "Origin: $PUBLIC_URL" -H 'Content-Type: application/json' --data @"$TMP/login.json" "$API/auth/login" | jq -r .accessToken)"
[ -n "$TOKEN" ] && [ "$TOKEN" != "null" ] || erreur "connexion refusée"

# ── 2. Envoi d'une photo (conversion WebP par Sharp) et d'un PDF ──
envoyer() { # <fichier> <type mime> <usage>
  curl -sf -H "Origin: $PUBLIC_URL" -H "Authorization: Bearer $TOKEN" \
    -F "file=@$1;type=$2" -F "type=$3" "$API/admin/upload" | jq -r .url
}
cp "$PREPROD_SRC/frontend/public/logo.png" "$TMP/photo-factice.png"
printf '%%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%%%EOF\n' > "$TMP/rapport-factice.pdf"

PHOTO="$(envoyer "$TMP/photo-factice.png" image/png card)"
PDF="$(envoyer "$TMP/rapport-factice.pdf" application/pdf document)"
info "photo envoyée : $PHOTO"
info "PDF envoyé    : $PDF"

# ── 3. Contenus factices (un par table principale) ──
info "insertion des contenus factices"
psql_super -d sensolidaire -q -v photo="$PHOTO" -v pdf="$PDF" <<'SQL'
BEGIN;
INSERT INTO "Location" (slug, name, country, description, image_url, image_alt, updated_at)
  VALUES ('lieu-factice', '[FACTICE] Lieu de test', 'Sénégal', 'Description factice.', :'photo', 'Photo factice', now());
INSERT INTO "TeamMember" (nom, role, category, avatar_url, updated_at)
  VALUES ('[FACTICE] Membre', 'Rôle factice', 'bureau', :'photo', now());
INSERT INTO "Partner" (name, logo_url, updated_at)
  VALUES ('[FACTICE] Partenaire', :'photo', now());
INSERT INTO "ActivityReport" (annee, url, updated_at)
  VALUES (2099, :'pdf', now());
INSERT INTO "MediaPost" (slug, title, theme, date, image_url, content, rattachement, updated_at)
  VALUES ('article-factice', '[FACTICE] Article', 'Test', now(), :'photo', 'Texte factice.', 'FRANCE', now());
INSERT INTO "Testimonial" (author_name, content, status, consent_given, updated_at)
  VALUES ('[FACTICE] Volontaire', 'Témoignage factice.', 'approved', true, now());
COMMIT;
SQL

info "vérification par l'API publique"
curl -sf "$API/team-members" | jq -r '.[] | select(.nom | startswith("[FACTICE]")) | "  équipe : \(.nom)"'
curl -sf -o /dev/null -w "  photo servie par Nginx : %{http_code}\n" "http://127.0.0.1:${PREPROD_HTTP_PORT:-8088}$PHOTO"
curl -sf -o /dev/null -w "  PDF servi par Nginx   : %{http_code}\n" "http://127.0.0.1:${PREPROD_HTTP_PORT:-8088}$PDF"
info "données factices en place"
