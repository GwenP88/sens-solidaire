# Grille de recette FR / EN (tâche 135)

Recette de la version bilingue avant le GO : sélecteur de langue, parcours clés dans les deux langues, téléchargement des PDF. À dérouler en préproduction avec les contenus réels (commit candidat), puis en production après la bascule (parcours marqués « P »).

*Créé le 12 décembre 2026. Adresses `/en/…` confirmées par Gwen le 12 décembre ; parcours PDF transmis par la session « Application, migrations et bilingue » le 12 décembre.*

Résultat : **OK**, **KO** (avec capture et adresse) ou **N/A**. Appareils : téléphone 375 px, tablette 768 px, ordinateur 1440 px.

---

## 1. Sélecteur de langue

| # | Vérification | FR | EN |
|---|---|---|---|
| S1 | Visible sur toutes les pages publiques, téléphone et ordinateur | | |
| S2 | Indique la langue active ; utilisable au clavier ; nom accessible | | |
| S3 | Passer de FR à EN garde la même page (équivalent traduit) | | |
| S4 | La langue reste choisie en changeant de page | | |
| S5 | La langue reste choisie après F5 | | |
| S6 | Lien ouvert directement dans la langue (adresse `/en/…`). Une fiche non traduite (mission, lieu, action, article) s'ouvre aussi sous `/en/…`, contenu en français, code 200 | | |
| S7 | Absent du dashboard, qui reste en français | | |
| S8 | `<html lang>` et titre de l'onglet dans la langue active | | |
| S9 | Sur une fiche mission **traduite**, passer FR → EN → FR sans recharger : le contenu de la fiche change de langue à chaque fois (correctif du 12 décembre) | | |

## 2. Parcours clés (chacun en FR puis en EN)

| # | Parcours | FR | EN | P |
|---|---|---|---|---|
| P1 | Accueil : menus, chiffres clés, missions, actions, témoignages, bandeau ODD, pied de page | | | P |
| P2 | Missions : filtres, ancres, fiche mission (tarifs, inclus, étapes, liens « Candidater » et don) | | | P |
| P3 | Lieu (`/lieux/…`) depuis une fiche mission | | | |
| P4 | Témoignages : lecture, puis envoi d'un témoignage (messages de validation et de succès) | | | P |
| P5 | Contact : envoi d'un message (en préproduction : aucun e-mail réel ; en production : reçu, 209) | | | P |
| P6 | Soutenir, À propos, Équipe, Rapports d'activité | | | |
| P7 | Notre impact, fiche d'une action terrain | | | |
| P8 | Éducation : sections, menu d'ancres, texte complet d'une carte | | | |
| P9 | Médias et actualités : filtres, ouverture d'un article, vidéo YouTube | | | |
| P10 | `/france` (prix en euros) et `/suisse` (prix en francs suisses) | | | |
| P11 | Mentions légales, confidentialité, cookies ; bannière cookies | | | P |
| P12 | Adresse de forme inconnue (`/n-existe-pas`, `/en/n-existe-pas`) : page « introuvable » avec un **vrai 404** (D1) | | | P |
| P13 | Adresse de forme valide mais sans contenu (`/missions/mission-inexistante`, mission en pause, lieu, action ou article) : page « introuvable », statut **200** et `noindex`. Limite acceptée par Gwen (soft 404, `suivi-mise-en-production.md` § 7) : 200 attendu, pas 404 | | | P |

## 3. Règles du bilingue

| # | Vérification | Résultat |
|---|---|---|
| R1 | Contenu non traduit affiché en français, sans texte vide ni clé technique | |
| R2 | Aucun texte fixe en français resté sur une page anglaise (menus, boutons, erreurs, dates) | |
| R3 | Dates et nombres au format de la langue | |
| R4 | Aucun appel à DeepL pendant la visite (outils du navigateur, onglet Réseau) | |
| R5 | Site et dashboard fonctionnels **sans clé DeepL** ; bouton « Traduire » indisponible avec message clair, saisie manuelle possible | |
| R6 | Avec clé : « Traduire en anglais » propose un texte, rien n'est public avant « Enregistrer » | |
| R7 | Quota épuisé : message clair, saisie manuelle possible | |
| R8 | Pages clés relues par Delphine en anglais | |

## 4. Documents PDF anglais ou français

Règle : site français → document français ; site anglais → document anglais s'il existe, sinon le français avec la mention exacte **« (PDF in French) »**. Un PDF anglais ne change jamais le statut « Complète / À traduire » d'une fiche.

**Cas communs** (sur chaque parcours D1 à D6)

| # | Cas | Langue du site | Attendu | Résultat |
|---|---|---|---|---|
| F1 | PDF anglais présent | EN | Le PDF anglais s'ouvre, sans mention | |
| F2 | PDF anglais présent | FR | Le PDF français s'ouvre | |
| F3 | Pas de PDF anglais | EN | Le PDF français s'ouvre, mention « (PDF in French) » | |
| F4 | Pas de PDF anglais | FR | Le PDF français s'ouvre, sans mention | |
| F5 | PDF anglais retiré dans le dashboard | EN | Retour au PDF français avec la mention | |
| F6 | Tous les cas | — | Fichier servi par le nouveau site (`/uploads/…`), jamais par `/wp-content/…` | |

**Parcours**

| # | Document | Dashboard | Site | Lot | Résultat |
|---|---|---|---|---|---|
| D1 | Guide du volontaire d'une mission | Missions › fiche › « Guide du volontaire », PDF anglais facultatif | `/missions/…` et `/en/missions/…`, bloc Infos pratiques | 135 | |
| D2 | Rapport d'activité | À propos › Rapports d'activité › fenêtre, « PDF anglais » facultatif | `/rapports-activite` et `/en/rapports-activite` | 135 | |
| D3 | Document joint à une publication | Formulaire de l'article | Fenêtre de l'article, FR et EN | 135 | |
| D4 | Fiche PDF d'une carte Éducation | Formulaire de la carte, « Fiche en anglais (facultatif) ». Refusé : fiche anglaise sans fiche française (« Ajoutez d'abord la fiche en français, puis sa version anglaise. ») | Bouton de la carte et de la fenêtre du texte complet, `/education-sensibilisation` et `/en/…` | suivant | |
| D5 | Bouton « Document à importer » d'une section Éducation | Formulaire de la section, « Document en anglais (facultatif) » | Bouton de la section. Un bouton vers une page (`/contact`) n'a **jamais** la mention | suivant | |
| D6 | Fichier d'une publication | Formulaire de l'article, « Le même fichier en anglais (facultatif) », proposé seulement avec un fichier. Refusé : fichier anglais sans fichier français | Carte « Consult » et fenêtre de l'article. Un lien vers un article de presse n'a **jamais** la mention | suivant | |

**Rapports de volontaires (D7, lot suivant)** : jamais traduits, un seul document sur les deux sites. Dashboard : Témoignages et rapports › fenêtre, « Langue du rapport ».

| # | Langue du rapport | Langue du site | Attendu | Résultat |
|---|---|---|---|---|
| D7a | Français | EN | Mention « (PDF in French) » | |
| D7b | Anglais | EN | Aucune mention | |
| D7c | Anglais | FR | Mention « (PDF en anglais) » | |
| D7d | Français | FR | Aucune mention | |

« Lot suivant » : migration `20261212194222_documents_anglais`, en attente de l'accord de Gwen. Avant ce lot, la mention affichée est « (in French) ».

**Pays (lot 135)** : sur `/en`, les pays s'affichent en anglais (fiches, cartes, filtres) ; les valeurs et le filtrage ne changent pas.

## 5. Référencement FR / EN

Règle décidée par Gwen le 12/12/2026 (`docs/conception-traduction-contenus.md`, § 2 et 3). Les 16 pages fixes sont bilingues. Une fiche dont le contenu principal est encore en français (aujourd'hui toutes, jusqu'à la migration 135) n'a pas de paire FR/EN.

| # | Vérification | Résultat |
|---|---|---|
| H1 | Page fixe (FR et EN) : `hreflang="fr"`, `hreflang="en"` et `x-default`, adresses absolues en `https://www.sensolidaire.org` | |
| H2 | Page fixe : liens réciproques, la page EN pointe vers la page FR et inversement. Fiche non traduite : **aucune** balise `hreflang`, ni en FR ni en EN | |
| H3 | Canonique de chaque langue vers elle-même. Fiche non traduite sous `/en/…` : robots `noindex, follow` ; sa version FR reste indexable | |
| H4 | `sitemap.xml` : pages fixes en FR et en EN avec `xhtml:link` ; fiches non traduites en FR seulement, sans `xhtml:link`. Données de dev du 12/12 : 63 entrées (32 pages fixes + 31 fiches) | |
| H5 | Fiche traduite (après 135) : paire FR/EN, `hreflang` et entrée EN du sitemap réapparaissent sans autre intervention | |
