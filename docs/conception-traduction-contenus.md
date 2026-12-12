# Tâche 135 — Traduction des contenus en base : conception

Préparée le 12 décembre 2026 ; **choix validés par Gwen le 12 décembre** (§ 2 à 4). La version anglaise fait partie de la V1 (décision 78). **Réalisation : § 9** (migration écrite et testée sur la base de test, pas encore appliquée à la base de développement).

Déjà fait (non commité) : adresses `/en/…`, sélecteur FR / EN, référencement bilingue, textes fixes du site public (`frontend/src/i18n/`), libellés des filtres traduits avec valeurs internes inchangées (`utils/filters.js`, `labelKey`).

## 1. Volume

Mesuré le 12 décembre (lecture seule, contenus publiés) : **environ 51 000 caractères**, soit 5 % du quota gratuit de DeepL (1 million de caractères).

| Contenu | Fiches | Caractères |
|---|---|---|
| Missions (et tarifs) | 8 | 18 200 |
| Lieux | 9 | 13 300 |
| Actions terrain | 6 | 4 700 |
| Articles | 14 | 4 400 |
| Sections et cartes Éducation | 7 | 5 800 |
| Équipe | 17 | 1 100 |
| Légendes des photos et boutons (`Media.label`) | 82 | 3 400 |

## 2. Choix validés

1. **Une colonne anglaise facultative par champ éditorial traduit** (`<champ>_en`, sans valeur par défaut).
2. **Libellés prédéfinis traduits dès la V1, valeurs internes conservées** : types de mission, thèmes des filtres, catégories de l'équipe (`direction`, `bureau`, `ca`, `egalement`), publics Éducation (`maternelle`, `college_lycee`…), rattachement France / Suisse, ODD. La valeur enregistrée en base et placée dans l'adresse ne change pas ; seul le libellé affiché suit la langue (clés dans `frontend/src/i18n/`). Aucune colonne nécessaire.
3. **Repli en français** : un champ sans anglais enregistré s'affiche en français.
4. **Fiche non traduite** (contenu principal encore en français) :
   - consultable sous `/en/…` (textes fixes en anglais, contenu en français, `lang="fr"` sur le bloc de contenu) ;
   - **exclue de l'indexation** : `noindex` sur sa page anglaise ;
   - **absente du sitemap anglais** : seule son adresse française y figure ;
   - **sans paire hreflang** : ni sur la page française, ni sur l'anglaise, tant qu'elle n'est pas traduite.

## 3. Quand une fiche est-elle « traduite » ?

Règle unique, calculée par le serveur (`backend/src/utils/translation.js`, `isTranslated`), testée en unitaire : une fiche est traduite quand **chacun de ses champs principaux remplis en français** (titre, description courte, description, texte : `title`, `short_description`, `description`, `content`, quand la colonne anglaise existe) a sa version anglaise enregistrée. Une seule règle pour tous les contenus, sans liste par modèle :

| Contenu | Champs principaux |
|---|---|
| Mission | `title_en`, `short_description_en`, `description_en` |
| Lieu | `description_en` |
| Action terrain | `title_en`, `description_en`, `content_en` |
| Article | `title_en`, `content_en` (article avec texte) ou `title_en` (lien vers un autre site, de toute façon non indexé) |
| Section / carte Éducation | `title_en`, `content_en` (section) ; `title_en`, `description_en`, et `content_en` si la carte a un texte complet (carte) |

Les champs secondaires (rôle du volontaire, infos pratiques, légendes…) se replient en français un par un, sans empêcher l'indexation. Les pages fixes sont toujours considérées comme traduites.

Conséquences :
- API publique : `?lang=en` renvoie pour chaque champ l'anglais ou, à défaut, le français, plus `translated: true | false` ;
- `useSEO` : `noindex` et pas d'`hreflang` si `translated` est faux (page anglaise), pas d'`hreflang` non plus sur la page française correspondante ;
- `sitemap.xml` : l'entrée anglaise et les `xhtml:link` ne sont produits que pour les fiches traduites (même règle, côté serveur) ;
- dashboard : colonne « Version anglaise : complète / incomplète » dans les listes.

## 4. Périmètre de la migration 135 (une seule migration SQL, colonnes facultatives)

| Table | Colonnes ajoutées |
|---|---|
| `Mission` | `title_en`, `short_description_en`, `description_en`, `volunteer_role_en`, `programme_en`, `included_en`, `not_include_en`, `how_to_go_en`, `admin_info_en`, `health_info_en`, `role_france_en`, `role_etranger_en`, `competences_en`, `duration_label_en`, `photo_hero_alt_en`, `photo_section_alt_en` |
| `MissionPricing` | `duration_label_en` |
| `Location` | `description_en`, `mission_ss_en`, `image_alt_en` |
| `FieldAction` | `title_en`, `description_en`, `content_en` |
| `MediaPost` | `title_en`, `content_en` |
| `EducationSection` | `eyebrow_en`, `title_en`, `content_en`, `price_eur_en`, `price_chf_en`, `price_detail_en` |
| `EducationItem` | `type_en`, `title_en`, `description_en`, `content_en` |
| `TeamMember` | `role_en`, `description_en` |
| `Media` | `label_en` (légende, texte du bouton) ; `lang` (`fr` par défaut, `en` pour un PDF anglais) |
| `ActivityReport` | `url_en` (PDF anglais facultatif) |
| `Testimonial` | `language` (langue d'origine, pour `lang` sur la citation ; jamais traduit) |
| Colonnes de texte alternatif créées par la 223 | leur `_en` (ex. `MediaPost.image_alt_en`, `FieldAction.image_alt_en`), dans la même migration si la 223 est passée avant |

Non concernés : noms propres (`TeamMember.nom`, `Location.name`, `Partner.name`), adresses et contacts, montants, rapports de mission et témoignages (langue d'origine). Pays : table de correspondance français → anglais à l'affichage (pas de colonne), valeur française conservée pour les filtres. Thèmes libres des articles et étiquettes libres des actions : affichés tels que saisis (une étiquette prédéfinie suit la règle 2).

Retour arrière : `ALTER TABLE … DROP COLUMN …` (aucune donnée existante modifiée). Procédure : CLAUDE.md § 10, migration lancée par Gwen.

## 5. Dashboard : saisie, DeepL, relecture

- Dans chaque formulaire, un bloc **« Version anglaise »** sous le français, mêmes champs (`FormElements`).
- **« Traduire en anglais »** : `POST /api/admin/translate` (compte connecté), DeepL côté serveur (source FR, cible `EN-GB`, clé `DEEPL_API_KEY` dans `backend/.env`, jamais envoyée au navigateur). Les propositions remplissent les champs anglais **sans enregistrer** ; un champ déjà rempli n'est pas écrasé sans confirmation (`ConfirmModal`).
- Relecture, correction, puis **« Enregistrer »** : seul l'enregistré est public. Saisie manuelle toujours possible.
- Messages non techniques, vouvoiement (quota épuisé, service injoignable, texte trop long). Mise en forme conservée (lignes vides, puces, repère `---`).
- Limite de débit (SEC-02), aucun texte conservé par le serveur, DeepL ajouté aux sous-traitants de la politique de confidentialité (188), conditions de l'offre gratuite vérifiées avant la mise en service, clé dans les secrets de production (140). Appel simulé dans les tests.

## 6. PDF anglais facultatifs

Documents de l'association : le site anglais propose le PDF anglais s'il existe, sinon le français avec la mention « (PDF in French) ». La présence du PDF anglais ne compte pas dans le statut « traduite ». Emplacements : guide du volontaire (`Media.lang = 'en'`), rapports d'activité (`ActivityReport.url_en`), documents joints d'un article (`Media.lang = 'en'`) ; avec la migration `documents_anglais` : fiche d'une carte Éducation (`EducationItem.external_url_en`), bouton document d'une section Éducation (`Media.file_url_en`), fichier d'une publication (`MediaPost.external_url_en`).

Rapports de volontaires et témoignages : jamais traduits, langue d'origine enregistrée (`Testimonial.language`, `MissionReport.language`) et signalée aux visiteurs de l'autre langue.

## 7. Ordre avec les tâches 223 et 163

Les trois tâches ajoutent des colonnes aux mêmes tables : une migration par tâche (commits thématiques, retour arrière simple), dans cet ordre.

| Ordre | Tâche | Pourquoi à cette place |
|---|---|---|
| 1 | **223 — Texte alternatif des photos** | Crée les colonnes de texte alternatif manquantes (photo principale des articles et des actions, cartes Éducation, délégations) et les affiche. **Pas un prérequis technique** (vérifié le 12 décembre) : la 135 avance sans elle ; la migration 223 créera chaque nouvelle colonne avec sa colonne `_en` (ex. `image_alt` et `image_alt_en`), que la règle générique de la 135 traduit sans autre changement. À terminer avant la traduction initiale avec Delphine. |
| 2 | **135 — Version anglaise des contenus** | Migration du § 4 (avec les `_en` des colonnes créées par la 223), puis backend (`pickLang`, `translated`, `?lang=en`, sitemap), frontend public, dashboard (bloc « Version anglaise »), route DeepL, traduction initiale avec Delphine, recette FR / EN. |
| 3 | **163 — Recadrage des photos** | Ajoute un point de cadrage par photo (position, indépendante de la langue) : aucune colonne `_en`, aucune dépendance avec la 135. Placée après pour ne pas modifier les mêmes formulaires du dashboard en même temps ; peut avancer en parallèle de la traduction initiale (étape 5 ci-dessous). |

Détail de la 135 une fois la 223 terminée :
1. migration (Gwen) ;
2. backend : `pickLang`, `translated`, `?lang=en` sur les routes publiques, champs anglais dans les routes admin, sitemap anglais filtré, tests d'intégration ;
3. frontend public : appels avec la langue, `lang="fr"` sur les blocs non traduits, `noindex` et paires conditionnelles, pays en anglais ;
4. dashboard : bloc « Version anglaise », colonne « complète / incomplète », puis route DeepL et bouton « Traduire en anglais » ;
5. traduction initiale des fiches publiées avec relecture de Delphine, puis recette FR / EN (`docs/recette-fr-en.md`).

## 8. Points encore ouverts

- Liste des champs principaux du § 3 : à confirmer par Gwen.
- Conditions de l'offre gratuite DeepL (réutilisation des textes) : à vérifier avant la mise en service.

## 9. Réalisation (12 décembre 2026, non commitée)

- **Migration** `backend/prisma/migrations/20261212181627_contenus_anglais` : colonnes du § 4 (sans celles de la 223), `Media.lang` (défaut `fr`), `Testimonial.language` (défaut `fr`). **Appliquée sur la base de développement le 12 décembre** (accord de Gwen), après sauvegarde (`~/sauvegardes/avant-135-2026-12-12.dump`) et contrôle sur une copie isolée : schéma conforme (`prisma migrate diff` sans écart), 19 tables identiques sur les colonnes d'origine, saisie anglaise, repli en français et plan du site vérifiés avec des données d'essai.
- **Serveur** : `utils/translation.js` (règle « traduite », repli, documents par langue, champs reçus du dashboard) ; `middlewares/localizeMiddleware.js` branché dans `app.js` : toute réponse publique suit `?lang=en`, toute réponse du dashboard reçoit `translated` ; valeurs calculées sur le texte (résumé, chapô, temps de lecture) aussi calculées sur l'anglais ; plan du site par la même règle ; `POST /api/admin/translate` (DeepL, EN-GB, limite de 20 demandes par minute et par compte, 50 textes et 30 000 caractères par demande, rien n'est enregistré).
- **Site public** : `publicFetch` ajoute `?lang=en` sur `/en/…` (langue donnée par `LanguageProvider`) ; `lang="fr"` sur le texte d'une fiche non traduite (`i18n/contentLanguage.js`) ; « (in French) » sur un PDF proposé seulement en français (guide, documents d'article, rapports) ; citation des témoignages annoncée dans sa langue d'origine, langue enregistrée à l'envoi (`language`).
- **Dashboard** : bloc « Version anglaise » (`components/admin/EnglishVersionSection.jsx`) dans chaque formulaire, bouton « Traduire en anglais » (champs vides remplis, texte déjà saisi remplacé seulement après confirmation), colonne « Version anglaise » dans les listes, PDF anglais facultatifs, langue des témoignages.
- **Tests** : unitaires (`tests/unit/translation*.test.js`), intégration (`tests/Translation.integration.test.js` : non traduite → traduite, plan du site, paires FR / EN, DeepL simulé ; champs anglais par ressource dans les `*.admin.test.js`), frontend (`tests/pages/ContenusAnglais.test.jsx`, `tests/components/EnglishVersionSection.test.jsx`, formulaires).
- **Noms de pays** : affichés en anglais sur `/en/…` (`countryNameEn` dans `backend/src/utils/countries.js`, champ `country_en` / `pays_en` / `destination_en` ajouté à la lecture, `frontend/src/utils/countryLabel.js`) ; valeurs enregistrées, filtres et adresses restent en français.
- **Documents anglais, suite** : migration séparée `20261212194222_documents_anglais` (`EducationItem.external_url_en`, `MediaPost.external_url_en`, `Media.file_url_en` pour les boutons Éducation, `MissionReport.language` défaut `fr`), formulaires et mention « (PDF in French) ». **Appliquée sur la base de développement le 12 décembre** (accord de Gwen), après sauvegarde (`~/sauvegardes/avant-documents-anglais-2026-12-12.dump`) et répétition sur une copie ; code intégré dans la foulée, contenus identiques. Règle : le PDF français est la référence, l'anglais est facultatif et refusé sans document français ; retirer le français retire l'anglais.
- **Changement de langue** : `Layout` reçoit une clé par langue dans `App.jsx` ; au clic sur FR / EN, la page affichée relit ses contenus dans la nouvelle langue (vérifié dans le navigateur).
- **À décider** : PDF des groupes jeunes (écrits dans `Missions.jsx`), guide du Service Civique (aucun champ), lien de presse anglais ; données : fiches Éducation encore sur l'ancien site, PDF des rapports de volontaires introuvables.
- **Hors lot** : traduction initiale des fiches avec Delphine, clé DeepL.

