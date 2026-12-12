# Migration SEO : anciennes adresses WordPress → nouveau site

Inventaire en lecture seule de `sensolidaire.org` (12 décembre 2026), correspondance avec les routes du nouveau site, redirections 301 et cas à arbitrer.

*Lot Préproduction, Claude B. Aucune intervention sur le site public, OVH, le VPS ou le DNS.*

---

## 1. Constat sur le site actuel

| Point | Constat |
|---|---|
| Domaine de référence | `https://www.sensolidaire.org` (le domaine sans www redirige vers www) |
| robots.txt | Tout autorisé, `Sitemap: https://www.sensolidaire.org/sitemap_index.xml` (Yoast) |
| Sitemap | 106 adresses : 80 pages, 20 articles, 4 catégories, 2 auteurs |
| Version anglaise | **Déjà en ligne sous `/en/`** : environ 45 pages ; 69 pages portent des balises `hreflang` (paires FR ↔ EN, utilisées pour le tableau anglais) |
| Statut des 106 adresses | Toutes en 200 ; aucune en `noindex` ; canoniques cohérentes |
| Descriptions | **95 pages sur 106 sans description** ; titres en « Titre - Sens Solidaires » |
| Liens hors sitemap | 30 : archives par date, pièces jointes, 4 anciennes pages mission déjà en 404 (`/kenya-volontariat-international/`…) |
| PDF liés depuis le site | 94 fichiers distincts sous `/wp-content/uploads/` : 91 accessibles, 3 déjà en 404 |

Données brutes conservées hors dépôt : `/tmp/claude-1000/s/799481963907/scratchpad/seo/` (`urls.tsv`, `pages.json`, `pdfs-statut.json`), à régénérer si besoin.

---

## 2. Nouveau site : points SEO vérifiés

| Point | État | Action |
|---|---|---|
| Titres et descriptions | Par page via `useSEO` (description coupée à 160 caractères) | Vérifier en recette sur les vrais contenus |
| URL canonique | Calculée depuis l'adresse affichée (`window.location.origin`) | Un seul domaine servi, l'autre redirigé (D11) |
| robots.txt | Tout autorisé sauf `/admin` | **Ajouter la ligne `Sitemap:`** |
| sitemap.xml | **Absent** | **À créer** (pages fixes + missions, lieux, actions terrain depuis la base ; versions `/en/` si D2) |
| Page introuvable | Code 200, aucune page « introuvable » | D1 |
| Langue | `<html lang="fr">` fixe | Avec D2 : `lang="en"` et `hreflang` sur les pages traduites |
| Préproduction | Écoute seulement sur `127.0.0.1` | Jamais publique sans mot de passe et `noindex` |

---

## 3. Tableau des adresses

Légende : **Conservée** = même adresse ; **301** = redirection directe active dans `deploy/nginx/redirections-wordpress.conf` (52 lignes au 12 décembre : 26 françaises, 26 anglaises ; conformes en préproduction sur données factices, « prêtes » seulement après la recette du candidat avec les vrais contenus) ; **Dx** = décision attendue (section 4).

### Pages françaises

| Ancienne adresse | Contenu | Destination proposée | Statut |
|---|---|---|---|
| `/` | Accueil | `/` | Conservée |
| `/temoignages/` | Témoignages | `/temoignages` | Conservée (301 retire la barre finale) |
| `/equipe/` | Équipe | `/equipe` | Conservée (301 retire la barre finale) |
| `/les-missions/` | Liste des missions | `/missions` | 301 |
| `/partez-en-mission/` | Partez en mission | `/missions` | 301 |
| `/volontariat-kenya-afrique-environnement-biodiversite/` | Mission Kenya | `/missions/volontariat-kenya-afrique-environnement-biodiversite` | 301 (même nom de page) |
| `/volontariat-sri-lanka-elephant-environnement/` | Mission Sri Lanka | `/missions/volontariat-sri-lanka-elephant-environnement` | 301 (même nom de page) |
| `/volontariat-perou-amazonie-biodiversite/` | Mission Pérou | `/missions/volontariat-perou-amazonie-biodiversite` | 301 (même nom de page) |
| `/volontariat-sumatra-biodiversite-orang-outan/` | Mission Sumatra | `/missions/volontariat-sumatra-biodiversite-orang-outan` | 301 (même nom de page) |
| `/senegal-volontariat-international/` | Mission Sénégal | `/missions/volontariat-senegal-agroecologie-environnement` | 301 |
| `/service-civique-a-linternational/` | Service civique | `/missions` | 301 |
| `/pourquoi-partir/` | Pourquoi partir ? | `/missions` | D3 |
| `/information-pour-les-groupes/` | Groupes | `/missions` | D3 |
| `/les-missions/mission-au-kenya-du-groupe-steiner/` | Récit de groupe | `/medias-et-actualites` ou 410 | D10 |
| `/notre-association/` | L'association | `/a-propos` | 301 |
| `/nos-partenaires/`, `/partenaire/` | Partenaires | `/a-propos` | 301 |
| `/adherer/` | Adhésion | `/soutenir` | 301 |
| `/contact-2/` | Contact | `/contact` | 301 |
| `/nos-resultats/` | Résultats | `/notre-impact` ou `/rapports-activite` | D4 |
| `/sens-solidaires-projets-environnementaux-international-volontariat-acces-a-leau-afrique-asie-amerique-latine/` | Projets à l'international | `/notre-impact` | 301 |
| `/actions-en-france-sens-solidaires-protection-de-la-biodiversite/` | Actions en France | `/notre-impact` ou `/france` | D5 |
| `/jardins-potagers-senegal/` | Projet | `/notre-impact/jardins-potagers-senegal` | 301 (action existante) |
| `/projet-acces-a-leau-senegal/` | Projet | `/notre-impact/filtres-eau-ecole-djibelor` ? | D6 |
| `/generateur-de-projet-sri-lanka/` | Projet | action terrain à créer, sinon `/notre-impact` | D6 |
| `/aide-aux-ecoles-damazonie/` | Projet | idem | D6 |
| `/projets-environnementaux-au-kenya/` | Projet | idem | D6 |
| `/echange-interculturel-avec-le-kenya/` | Projet | idem | D6 |
| `/senegal-comprendre-la-crise-climatique/` | Projet | idem | D6 |
| `/france-cote-divoire-de-la-correspondance-aux-actions-pour-des-villes-durables/` | Projet | idem | D6 |
| `/atelier-enfants/` | Ateliers scolaires | `/education-sensibilisation` | 301 |
| `/correspondancecoles/`, `/correspondance-entre-ecoles/` | Correspondance | `/education-sensibilisation` | 301 |
| `/relais-local-eco-ecole/` | Éco-école | `/education-sensibilisation` | 301 |
| `/semaine-du-developpement-durable/` | Festivals, événements | `/education-sensibilisation` ou `/medias-et-actualites` | D7 |
| `/medias/`, `/revue-de-presse-sens-afrique-2/`, `/radio-ethic-recu-sensafrique/`, `/news-letter/` | Médias | `/medias-et-actualites` | 301 |
| `/category/actualites/` | Archive des actualités | `/medias-et-actualites` | 301 |
| `/nouvelle-antenne-au-grand-geneve/` | Actualité | `/suisse` ou `/medias-et-actualites` | D8 |
| `/conference-des-nations-unies-table-ronde-sens-solidaires/` | Actualité | `/medias-et-actualites` si l'article existe, sinon 410 | D10 |
| 17 autres articles 2012-2021 (vide-greniers, trophées, concert, festivals, plaidoyer, mini-documentaire, `/news-3/`…) | Actualités anciennes | idem | D10 |
| `/category/…` (3 autres), `/author/…`, `/2012/06/14/`… (archives par date), `…/attachment/…` | Archives WordPress | 410 | D10 |
| `/wp-content/uploads/…/*.pdf` (94) | PDF | nouveau fichier envoyé via le dashboard, sinon 410 | D9 |

Pages hors V1 : `/mentions-legales`, `/confidentialite`, `/cookies`, `/lieux/…`, `/notre-impact/…`, `/rapports-activite`, `/france`, `/suisse` sont nouvelles (pas d'ancienne adresse).

### Pages anglaises (`/en/…`)

Destination selon D2 : **avec** adresses anglaises, `/en/` + route équivalente ; **sans**, page française équivalente (301).

| Anciennes adresses | Équivalent |
|---|---|
| `/en/home/` | accueil |
| `/en/international-volunteer-opportunities/`, `/en/why-should-you-go/`, `/en/information-for-groups/`, `/en/international-civic-service-volunteering/` | missions |
| `/en/kenya-…`, `/en/sri-lanka-…`, `/en/amazonian-forest-…`, `/en/indonesia-…`, `/en/senegal-international-volunteering/` | fiche mission du pays |
| `/en/our-organization/`, `/en/our-partners/`, `/en/the-team/`, `/en/our-team/` | à propos / équipe |
| `/en/testimonies/` | témoignages |
| `/en/contact-us/`, `/en/sign-up/` | contact / soutenir |
| `/en/action-in-the-territory/`, `/en/our-results/`, 8 pages de projets (`/en/vegetable-gardens-senegal/`…) | notre impact (même règle que D6) |
| `/en/school-workshops-adults/`, `/en/school-correspondence/`, `/en/eco-school-local-relay/`, `/en/festivals-events-exhibitions-2/` | éducation |
| `/en/media/`, `/en/medias-2/`, `/en/press-article(s)/`, `/en/radio-interviews/`, `/en/newsletters/` | médias et actualités |
| `/en/the-paths-of-the-world-festival/`, `/en/table-ronde-sens-solidaires-event-unoc/`, `/en/steiners-group-mission-in-kenya/`, `/en/category/…` | D10 |

Le tableau ligne par ligne des pages anglaises sera ajouté à `redirections-wordpress.conf` une fois D2 tranchée.

---

## 4. Décisions à prendre

| # | Question | Recommandation |
|---|---|---|
| D1 | Adresse inconnue : code 200 aujourd'hui | Vraie réponse 404 : page « introuvable » dans l'application (session A) et Nginx qui renvoie 404 hors des routes connues |
| D2 | Adresses anglaises distinctes (`/en/…`) | Oui : le site actuel en a déjà ; elles conservent le référencement anglais et permettent `hreflang` |
| D3 | Pourquoi partir (congé solidaire), Information groupes (départs de groupe) | Aucun équivalent : le nouveau site n'a ni congé solidaire ni mission de groupe. Pas de redirection. Choix de Delphine : recréer le contenu, ou 410 si l'offre est arrêtée |
| D4 | Nos résultats | Contenu principal = liste des rapports d'activité → `/rapports-activite`, à confirmer sur le candidat avec les vrais rapports |
| D5 | Actions en France | Ateliers et correspondances repris → `/education-sensibilisation` ; la partie festivals n'a pas d'équivalent (voir D7) |
| D6 | 7 pages de projets | Équivalent certain : jardins-potagers-senegal. Les autres : créer l'action terrain correspondante, sinon décision de Delphine ; jamais `/notre-impact` par défaut |
| D7 | Festivals, événements, expositions | Pas de page équivalente. 3 articles proches existent (forums, festival 2020) mais un article n'a pas d'adresse propre (demande faite à la session A). En attente |
| D8 | Nouvelle antenne au Grand Genève | Aucun article repris. Choix de Delphine : le recréer dans Médias, ou 410 |
| D9 | PDF de l'ancien site | Redirection de chaque PDF renvoyé via le dashboard vers son nouveau fichier ; 410 pour les autres (anciennes attestations, newsletters non reprises). Avis de Delphine pour les « Conseils pratiques » par pays |
| D10 | Anciens articles et archives WordPress | Redirection vers l'article précis seulement quand il aura une adresse propre ; 410 seulement après validation de Delphine ; jamais l'accueil ni une page générale |
| D11 | Domaine de référence | **Vérifié le 12 décembre** : le site actuel redirige vers `https://www.sensolidaire.org` et ses balises canoniques pointent sur www. Garder www ; `sensolidaire.org` → 301 vers www |

---

## 5. Google Search Console

Si vous y avez accès (propriété `sensolidaire.org` ou `https://www.sensolidaire.org/`), exportez au format CSV ou Google Sheets :

1. **Performances → Résultats de recherche**, période **16 derniers mois**, onglet **Pages** (clics, impressions, position). C'est la priorité : les pages qui attirent des visiteurs doivent avoir une destination exacte.
2. **Même rapport, onglet Requêtes** : mots-clés à garder dans les nouveaux titres et descriptions.
3. **Indexation → Pages** : liste des pages indexées et non indexées.
4. **Liens → Pages les plus liées** (liens externes) : adresses à ne pas perdre, y compris des PDF.

Après la bascule : vérifier la propriété pour le nouveau site si besoin, envoyer `https://www.sensolidaire.org/sitemap.xml`, suivre les erreurs 404 et la couverture pendant 4 à 6 semaines.
