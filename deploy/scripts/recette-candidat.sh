#!/usr/bin/env bash
# deploy/scripts/recette-candidat.sh
# Recette technique d'une préproduction : pages FR/EN, redirections, fichiers, plan du site, fiches traduites, PDF FR/EN. Lecture seule.
#
# Usage : bash deploy/scripts/recette-candidat.sh [fichier .env de la préproduction]   (défaut : deploy/preprod/.env)
# Rapport : ~/sensolidaire-preprod/recettes/<date>-<commit>/ ; code de sortie 1 si un écart est trouvé.

set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib-preprod.sh"

charger_config "${1:-$DEPLOY_DIR/preprod/.env}"
BASE="http://127.0.0.1:${PREPROD_HTTP_PORT:-8088}"
DOMAINE="https://www.sensolidaire.org"
COMMIT="${PREPROD_TAG:-inconnu}"
RAPPORT="$PREPROD_HOME/recettes/$(date +%Y%m%d-%H%M%S)-$COMMIT"
mkdir -p "$RAPPORT"
psql_base() { psql_super -d sensolidaire "$@"; }

ok()      { echo "OK          $*"; }
ecart()   { echo "ÉCART       $*"; }
absent()  { echo "NON DISPO   $*"; }
code_de() { curl -s -o /dev/null -w '%{http_code}' "$BASE$1"; }

# attendre <chemin> <code attendu> [libellé]
attendre() {
  local c; c="$(code_de "$1")"
  if [ "$c" = "$2" ]; then ok "$1 → $c ${3:-}"; else ecart "$1 → $c (attendu $2) ${3:-}"; fi
}

echo "Recette de la préproduction $PREPROD_PROJECT, commit $COMMIT, $BASE"
echo "Rapport : $RAPPORT"

# ── 1. Pages FR / EN en accès direct ────────────────────────────────────────
{
echo; echo "== 1. Pages en accès direct (codes HTTP ; le contenu affiché se vérifie dans le navigateur) =="
for p in / /missions /temoignages /contact /soutenir /rapports-activite /a-propos /equipe /notre-impact \
         /medias-et-actualites /education-sensibilisation /france /suisse /mentions-legales /confidentialite /cookies; do
  attendre "$p" 200
  [ "$p" = / ] && attendre /en 200 || attendre "/en$p" 200
done
# Une fiche publiée de chaque sorte, lue en base : FR et EN
while IFS=$'\t' read -r base slug; do
  [ -n "$slug" ] || continue
  attendre "$base/$slug" 200 "(fiche publiée)"
  attendre "/en$base/$slug" 200 "(fiche publiée, EN)"
done < <(psql_base -At -F $'\t' -c "
  (SELECT '/missions', slug FROM \"Mission\" WHERE is_active AND type = 'volontariat_individuel' ORDER BY slug LIMIT 1)
  UNION ALL (SELECT '/lieux', slug FROM \"Location\" WHERE is_active ORDER BY slug LIMIT 1)
  UNION ALL (SELECT '/notre-impact', slug FROM \"FieldAction\" WHERE is_active ORDER BY slug LIMIT 1)
  UNION ALL (SELECT '/medias-et-actualites', slug FROM \"MediaPost\" WHERE is_active AND external_url IS NULL ORDER BY slug LIMIT 1)")
attendre /n-existe-pas 404 "(forme inconnue : vraie 404)"
attendre /en/n-existe-pas 404 "(forme inconnue : vraie 404)"
attendre /missions/mission-inexistante 200 "(forme valide : soft 404 accepté, « introuvable » + noindex à voir dans le navigateur)"
attendre /missions/ 301 "(barre finale retirée)"
attendre /admin 200
if curl -sI "$BASE/admin" | grep -qi '^x-robots-tag: noindex'; then ok "/admin : en-tête X-Robots-Tag noindex"; else ecart "/admin : en-tête X-Robots-Tag absent"; fi
attendre /robots.txt 200
if curl -s "$BASE/robots.txt" | grep -q "^Sitemap: $DOMAINE/sitemap.xml"; then ok "robots.txt : ligne Sitemap"; else absent "robots.txt : pas de ligne « Sitemap: $DOMAINE/sitemap.xml »"; fi
} | tee "$RAPPORT/1-pages.txt"

# ── 2. Redirections des anciennes adresses WordPress ─────────────────────────
{
echo; echo "== 2. Redirections WordPress =="
bash "$DEPLOY_DIR/scripts/verifier-redirections.sh" "$BASE" | tail -n 30
} | tee "$RAPPORT/2-redirections.txt"

# ── 3. Fichiers cités en base (photos, PDF, audio) ───────────────────────────
{
echo; echo "== 3. Fichiers cités dans la base =="
dc exec -T db pg_dump -U postgres --data-only -d sensolidaire \
  | grep -oE "(https?://[a-z.]*sensolidaire\.org)?/(uploads|pdfs|wp-content)/[^[:space:]\"'<>,)\\]+" | sort -u > "$RAPPORT/fichiers-cites.txt" || true
total=0; bons=0
while read -r ref; do
  total=$((total + 1))
  case "$ref" in
    http*) ecart "lien vers l'ancien site, à reprendre dans le dashboard : $ref"; continue ;;
    /pdfs/*|/wp-content/*) ecart "fichier inexistant sur le nouveau site : $ref"; continue ;;
  esac
  read -r c t < <(curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$BASE$ref")
  if [ "$c" = 200 ] && [[ "$t" != text/html* ]]; then bons=$((bons + 1)); else ecart "$ref → $c $t"; fi
done < "$RAPPORT/fichiers-cites.txt"
echo "-- fichiers cités : $total, servis correctement : $bons"
} | tee "$RAPPORT/3-fichiers.txt"

# ── 4. Plan du site, comparé aux contenus publiés ────────────────────────────
{
echo; echo "== 4. Plan du site =="
type_sitemap="$(curl -s -o "$RAPPORT/sitemap.xml" -w '%{http_code} %{content_type}' "$BASE/sitemap.xml")"
if [[ "$type_sitemap" != "200 application/xml"* ]]; then
  absent "/sitemap.xml → $type_sitemap (version sans plan du site)"
else
  # Fiches publiées, mêmes règles que le site : missions de volontariat individuel, lieux, actions, articles hébergés sur le site
  attendu_fiches="$(psql_base -At -c "
    SELECT (SELECT count(*) FROM \"Mission\" WHERE is_active AND type = 'volontariat_individuel')
         + (SELECT count(*) FROM \"Location\" WHERE is_active)
         + (SELECT count(*) FROM \"FieldAction\" WHERE is_active)
         + (SELECT count(*) FROM \"MediaPost\" WHERE is_active AND external_url IS NULL)")"
  python3 -I - "$RAPPORT/sitemap.xml" "$DOMAINE" "$attendu_fiches" > "$RAPPORT/sitemap-analyse.txt" <<'PY'
import sys, xml.etree.ElementTree as ET
fichier, domaine, attendu_fiches = sys.argv[1], sys.argv[2], int(sys.argv[3])
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9', 'x': 'http://www.w3.org/1999/xhtml'}
urls = ET.parse(fichier).getroot().findall('s:url', ns)
ecarts, chemins = [], []
fixes = {'/', '/missions', '/temoignages', '/contact', '/soutenir', '/rapports-activite', '/a-propos', '/equipe', '/notre-impact',
         '/medias-et-actualites', '/education-sensibilisation', '/france', '/suisse', '/mentions-legales', '/confidentialite', '/cookies'}
paires = seules = 0
for u in urls:
    loc = u.find('s:loc', ns).text
    if not loc.startswith(domaine + '/') and loc != domaine:
        ecarts.append(f'adresse hors du domaine de référence : {loc}')
    chemin = loc[len(domaine):] or '/'
    chemins.append(chemin)
    alt = {l.get('hreflang'): l.get('href') for l in u.findall('x:link', ns)}
    fr = chemin[3:] or '/' if chemin == '/en' or chemin.startswith('/en/') else chemin
    if alt:
        paires += 1
        if set(alt) != {'fr', 'en', 'x-default'} or alt['x-default'] != alt['fr']:
            ecarts.append(f'paire de langues incomplète : {loc}')
    else:
        seules += 1
        if chemin.startswith('/en'):
            ecarts.append(f'page anglaise sans paire (fiche non traduite) inscrite : {loc}')
        if chemin in fixes:
            ecarts.append(f'page fixe sans paire de langues : {loc}')
doublons = {c for c in chemins if chemins.count(c) > 1}
ecarts += [f'adresse en double : {c}' for c in sorted(doublons)]
fixes_fr = {c for c in chemins if c in fixes}
if fixes_fr != fixes:
    ecarts.append(f'pages fixes absentes : {sorted(fixes - fixes_fr)}')
fiches_fr = [c for c in chemins if c not in fixes and not (c == '/en' or c.startswith('/en/'))]
traduites = len([c for c in chemins if c.startswith('/en/') and c[3:] not in fixes])
if len(fiches_fr) != attendu_fiches:
    ecarts.append(f'fiches publiées : {len(fiches_fr)} dans le plan, {attendu_fiches} en base')
print(f'entrées : {len(urls)} | pages fixes : {len(fixes_fr)} x 2 | fiches : {len(fiches_fr)} (base : {attendu_fiches}) | fiches traduites : {traduites}')
for e in ecarts: print('ÉCART ' + e)
for c in chemins: print('CHEMIN ' + c)
PY
  head -1 "$RAPPORT/sitemap-analyse.txt"
  while read -r ligne; do ecart "${ligne#ÉCART }"; done < <(grep '^ÉCART ' "$RAPPORT/sitemap-analyse.txt" || true)
  # Chaque adresse du plan répond 200 en accès direct
  n=0; while read -r chemin; do
    n=$((n + 1)); c="$(code_de "$chemin")"; [ "$c" = 200 ] || ecart "plan du site : $chemin → $c"
  done < <(sed -n 's/^CHEMIN //p' "$RAPPORT/sitemap-analyse.txt")
  ok "plan du site : $n adresses interrogées"
fi
} | tee "$RAPPORT/4-sitemap.txt"

# Lit une réponse JSON de l'API sur l'entrée standard et affiche la valeur demandée (vide si absente)
#   champ_json translated   → true / false / vide (fiche : objet, ou objet enveloppé dans un autre)
#   champ_json urls         → « annee<TAB>url » pour chaque rapport d'activité
champ_json() {
  python3 -I -c '
import sys, json
quoi = sys.argv[1]
try: d = json.load(sys.stdin)
except Exception: sys.exit(0)
if quoi == "translated":
    cands = [d] + ([v for v in d.values() if isinstance(v, dict)] if isinstance(d, dict) else [])
    for c in cands:
        if isinstance(c, dict) and "translated" in c: print(str(c["translated"]).lower()); break
elif quoi == "urls":
    for r in (d if isinstance(d, list) else d.get("data", [])):
        print("%s\t%s" % (r.get("annee"), r.get("url")))
' "$1" || true
}
servi() { # servi <chemin> → vrai si 200 et pas une page HTML
  local c t; read -r c t < <(curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$BASE$1")
  [ "$c" = 200 ] && [[ "$t" != text/html* ]]
}

# ── 5. Fiches traduites ou en repli sur le français ──────────────────────────
{
echo; echo "== 5. Fiches : traduite (présente en /en dans le plan du site) ou en repli (absente) =="
traduites=0; repli=0; nondispo=0
while IFS=$'\t' read -r api page slug; do
  [ -n "$slug" ] || continue
  t_en="$(curl -s "$BASE/api/$api/$slug?lang=en" | champ_json translated)"
  t_fr="$(curl -s "$BASE/api/$api/$slug" | champ_json translated)"
  if [ -z "$t_en" ]; then nondispo=$((nondispo + 1)); continue; fi
  [ "$t_en" = "$t_fr" ] || ecart "$page/$slug : indication « traduite » différente en FR ($t_fr) et en EN ($t_en)"
  if [ -s "$RAPPORT/sitemap-analyse.txt" ]; then
    if grep -qx "CHEMIN /en$page/$slug" "$RAPPORT/sitemap-analyse.txt"; then dans_plan=oui; else dans_plan=non; fi
    if [ "$t_en" = true ] && [ "$dans_plan" = non ]; then ecart "/en$page/$slug : fiche traduite absente du plan du site"; fi
    if [ "$t_en" = false ] && [ "$dans_plan" = oui ]; then ecart "/en$page/$slug : fiche non traduite inscrite au plan du site"; fi
  fi
  if [ "$t_en" = true ]; then traduites=$((traduites + 1)); else repli=$((repli + 1)); fi
done < <(psql_base -At -F $'\t' -c "
  SELECT 'missions', '/missions', slug FROM \"Mission\" WHERE is_active AND type = 'volontariat_individuel'
  UNION ALL SELECT 'locations', '/lieux', slug FROM \"Location\" WHERE is_active
  UNION ALL SELECT 'field-actions', '/notre-impact', slug FROM \"FieldAction\" WHERE is_active
  UNION ALL SELECT 'media-posts', '/medias-et-actualites', slug FROM \"MediaPost\" WHERE is_active AND external_url IS NULL")
if [ "$nondispo" -gt 0 ] && [ $((traduites + repli)) -eq 0 ]; then
  absent "indication « traduite » absente de l'API (version sans contenus anglais)"
else
  ok "fiches traduites : $traduites, en repli sur le français : $repli (cohérence avec le plan du site vérifiée)"
  [ "$nondispo" -eq 0 ] || ecart "$nondispo fiche(s) sans indication « traduite » dans l'API"
fi
} | tee "$RAPPORT/5-traductions.txt"

# ── 6. Documents PDF : anglais s'il existe, sinon français ───────────────────
{
echo; echo "== 6. Documents PDF anglais ou français =="
if ! psql_base -At -c "SELECT 1 FROM information_schema.columns WHERE table_name = 'ActivityReport' AND column_name = 'url_en'" | grep -q 1; then
  absent "rapports d'activité : pas de colonne anglaise (version sans contenus anglais)"
else
  curl -s "$BASE/api/activity-reports" | champ_json urls > "$RAPPORT/rapports-fr.tsv"
  curl -s "$BASE/api/activity-reports?lang=en" | champ_json urls > "$RAPPORT/rapports-en.tsv"
  n=0
  while IFS=$'\t' read -r annee url url_en; do
    n=$((n + 1))
    attendu_en="${url_en:-$url}"
    fr="$(awk -F'\t' -v a="$annee" '$1 == a { print $2 }' "$RAPPORT/rapports-fr.tsv")"
    en="$(awk -F'\t' -v a="$annee" '$1 == a { print $2 }' "$RAPPORT/rapports-en.tsv")"
    [ "$fr" = "$url" ] || ecart "rapport $annee, site français : $fr (attendu $url)"
    [ "$en" = "$attendu_en" ] || ecart "rapport $annee, site anglais : $en (attendu $attendu_en)"
    bon=1
    for f in "$url" ${url_en:+"$url_en"}; do
      case "$f" in
        /uploads/*) servi "$f" || { ecart "rapport $annee : $f non servi"; bon=0; } ;;
        *) ecart "rapport $annee : $f n'est pas un fichier du site (à renvoyer depuis le dashboard)"; bon=0 ;;
      esac
    done
    [ "$bon" = 1 ] || continue
    if [ -n "$url_en" ]; then ok "rapport $annee : PDF anglais sur /en, français sur le site français"
    else ok "rapport $annee : PDF français sur les deux sites (mention « (PDF in French) » à voir dans le navigateur, grille D2)"; fi
  done < <(psql_base -At -F $'\t' -c "SELECT annee, url, coalesce(url_en, '') FROM \"ActivityReport\" WHERE is_active ORDER BY annee")
  echo "-- rapports d'activité publiés : $n"
  # Documents anglais rattachés aux autres contenus (Media.lang = 'en')
  m=0
  while IFS=$'\t' read -r entite id url; do
    m=$((m + 1)); servi "$url" || ecart "document anglais $entite $id : $url non servi"
  done < <(psql_base -At -F $'\t' -c "SELECT entity_type, entity_id, file_url FROM \"Media\" WHERE lang = 'en' AND file_type IN ('pdf', 'document') ORDER BY 1, 2")
  ok "documents anglais rattachés aux contenus : $m (choix anglais / français par page : grille du navigateur)"
fi
} | tee "$RAPPORT/6-pdf.txt"

# ── 7. Documents anglais du lot « documents anglais » (cartes, boutons, publications, rapports de volontaires) ──
# Règle : site EN = champ _en s'il est rempli, sinon le document français (mention « (PDF in French) ») ; site FR = français.
# Tout se lit dans l'API : la réponse française porte les deux champs.
{
echo; echo "== 7. Documents anglais : cartes Éducation, boutons de section, publications, rapports de volontaires =="
for r in education-items education-sections media-posts mission-reports; do
  curl -s "$BASE/api/$r" > "$RAPPORT/api-$r-fr.json"
  curl -s "$BASE/api/$r?lang=en" > "$RAPPORT/api-$r-en.json"
done
python3 -I - "$RAPPORT" > "$RAPPORT/documents-anglais.txt" <<'PY'
import sys, json, os
d = sys.argv[1]
def lire(r, l):
    try: v = json.load(open(os.path.join(d, f'api-{r}-{l}.json'), encoding='utf-8'))
    except Exception: return None
    return v if isinstance(v, list) else None
def est_document(u): return isinstance(u, str) and (u.startswith('/uploads/documents/') or u.lower().endswith('.pdf'))

# (ressource, nom affiché, extraction → liste de (clé, objet), champ, champ anglais)
def fiches(lst): return [(o.get('id'), o) for o in lst]
def boutons(lst): return [((s.get('id'), b.get('id', i)), b) for s in lst for i, b in enumerate(s.get('buttons') or [])]
cas = [('education-items', 'carte Éducation', fiches, 'external_url', 'external_url_en'),
       ('education-sections', 'bouton de section', boutons, 'file_url', 'file_url_en'),
       ('media-posts', 'publication', fiches, 'external_url', 'external_url_en')]
for r, nom, extraire, champ, champ_en in cas:
    fr, en = lire(r, 'fr'), lire(r, 'en')
    if fr is None or en is None:
        print(f'ÉCART {nom} : réponse de /api/{r} illisible'); continue
    fr, en = dict(extraire(fr)), dict(extraire(en))
    if fr and not any(champ_en in o for o in fr.values()):
        print(f'NON DISPO {nom} : pas de champ {champ_en} (version sans le lot « documents anglais »)'); continue
    anglais = mention = 0
    for k, o in fr.items():
        u, u_en = o.get(champ), o.get(champ_en)
        if k not in en: print(f'ÉCART {nom} {k} : absent du site anglais'); continue
        attendu = u_en or u
        if en[k].get(champ) != attendu: print(f'ÉCART {nom} {k}, site anglais : {en[k].get(champ)} (attendu {attendu})')
        if u_en and not u: print(f'ÉCART {nom} {k} : document anglais sans document français')
        if u_en: anglais += 1; print(f'FICHIER {u_en}')
        elif est_document(u): mention += 1
        if est_document(u) or (u or '').startswith('/uploads/'): print(f'FICHIER {u}')
    print(f'OK {nom} : {len(fr)} au total, {anglais} avec document anglais, {mention} avec la mention « (PDF in French) » sur /en')

fr, en = lire('mission-reports', 'fr'), lire('mission-reports', 'en')
if fr is None or en is None:
    print('ÉCART rapport de volontaire : réponse de /api/mission-reports illisible')
elif fr and not any('language' in o for o in fr):
    print('NON DISPO rapport de volontaire : pas de champ language (version sans le lot « documents anglais »)')
else:
    en_par_id = {o.get('id'): o for o in en}
    langues = {'fr': 0, 'en': 0}
    for o in fr:
        e = en_par_id.get(o.get('id'))
        if e is None: print(f'ÉCART rapport de volontaire {o.get("id")} : absent du site anglais'); continue
        if e.get('pdf_url') != o.get('pdf_url'): print(f'ÉCART rapport de volontaire {o.get("id")} : document différent entre FR et EN')
        lg = o.get('language')
        if lg not in langues: print(f'ÉCART rapport de volontaire {o.get("id")} : langue inconnue « {lg} »')
        else: langues[lg] += 1
        if (o.get('pdf_url') or '').startswith('/uploads/'): print(f'FICHIER {o.get("pdf_url")}')
    print(f'OK rapports de volontaires : {langues["fr"]} en français (mention sur /en), {langues["en"]} en anglais (mention sur le site français)')
PY
while read -r ligne; do
  case "$ligne" in
    "OK "*) ok "${ligne#OK }" ;;
    "ÉCART "*) ecart "${ligne#ÉCART }" ;;
    "NON DISPO "*) absent "${ligne#NON DISPO }" ;;
  esac
done < "$RAPPORT/documents-anglais.txt"
# Chaque document cité répond (les liens vers d'autres sites ne sont pas interrogés)
n=0; while read -r f; do
  n=$((n + 1)); servi "$f" || ecart "document $f non servi"
done < <(sed -n 's/^FICHIER //p' "$RAPPORT/documents-anglais.txt" | grep '^/' | sort -u)
echo "-- documents du site interrogés : $n (les liens vers l'ancien site sont comptés en section 3)"
} | tee "$RAPPORT/7-documents-anglais.txt"

# ── Bilan ────────────────────────────────────────────────────────────────────
# Les sections tournent dans des sous-processus (tee) : les compteurs sont relus dans les rapports
ECARTS="$(cat "$RAPPORT"/[1-7]-*.txt | grep -c '^ÉCART' || true)"
NON_DISPO="$(cat "$RAPPORT"/[1-7]-*.txt | grep -c '^NON DISPO' || true)"
REDIR="$(grep -o '[0-9]* en écart' "$RAPPORT/2-redirections.txt" | grep -o '^[0-9]*' || echo 0)"
ECARTS=$((ECARTS + REDIR))
echo
echo "== Bilan : commit $COMMIT, $ECARTS écart(s), $NON_DISPO contrôle(s) non disponible(s) sur cette version =="
echo "commit=$COMMIT ecarts=$ECARTS non_disponibles=$NON_DISPO" > "$RAPPORT/BILAN.txt"
[ "$ECARTS" -eq 0 ]
