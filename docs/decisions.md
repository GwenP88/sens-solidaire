# Décisions prises en cours de développement — Sens Solidaires

Historique des choix techniques et fonctionnels faits pendant le développement, avec leur justification. Chaque ligne explique pourquoi le code est tel qu'il est : à consulter avant de revenir sur un choix.

La colonne « Document » renvoie aux documents de conception du début du projet (archivés hors du dépôt) : elle indique ce que la décision a modifié par rapport à la conception initiale.

**Légende** : ✅ Appliquée · ⏳ En attente · 📋 Décision prise, non reportée dans la conception initiale

---

## Tableau des modifications

| N° | Date | Document | Modification | Raison | Statut |
|---|---|---|---|---|---|
| 01 | 30/05/26 | Guide 2 — Navbar (§2.4.1) | Remplacement de 'Actions éducatives' par 'Notre impact ▾' avec deux sous-pages : Actions sur le terrain / Éducation & sensibilisation | Meilleure architecture UX — sépare conversion et preuve d'impact. Réduit la charge cognitive (6 liens au lieu de 7) | 📋 À documenter |
| 02 | 30/05/26 | Guide 2 — Pages (§2.2) | Page 'Notre impact' ajoutée comme page parente regroupant Actions sur le terrain / Éducation & sensibilisation | Cohérence avec la modification navbar — création d'un niveau de navigation intermédiaire | 📋 À documenter |
| 03 | 30/05/26 | Tous les guides — Navbar | Libellés navbar finalisés : Accueil (🏠) · Missions ▾ · À propos ▾ · Notre impact ▾ · Médias & actualités · Contact · FR · Faire un don | Décision UX finale après réflexion sur les profils utilisateurs (bénévoles, donateurs, enseignants, RSE) | 📋 À documenter |
| 04 | 30/05/26 | Palette — Guide de style | #1E4D2B remplacé par #143601 partout dans la palette | Contraste WCAG AAA — ratio 12.48:1 | ✅ Appliquée |
| 05 | 30/05/26 | Composants — Boutons | Suppression de Button/Dark et Button/Ghost | Redondants avec les nouveaux boutons | 📋 À documenter |
| 06 | 30/05/26 | Button/Primary | Fond #A44A2F (terracotta) au lieu du vert | Meilleure différenciation visuelle des CTA | 📋 À documenter |
| 07 | 30/05/26 | Button/Secondary | Fond #143601 vert foncé | Cohérence avec la palette mise à jour | 📋 À documenter |
| 08 | 30/05/26 | Règle palette | #2F8A3A = accents uniquement / #143601 = fonds et boutons | Accessibilité — ratio insuffisant sur boutons avec #2F8A3A en fond | 📋 À documenter |
| 09 | 02/06/26 | Navbar — Hero | Gradient noir 70%→0% ajouté en haut du Hero | Lisibilité des liens navbar sur image immersive | 📋 À documenter |
| 10 | 02/06/26 | Logo navbar | Cercle blanc 40% opacité derrière le logo. Version blanche du logo à demander à la cliente | Logo illisible sur Hero immersif — navbar transparente | 📋 À documenter |
| 11 | 02/06/26 | Composants — ODD | Icônes ODD officielles ONU remplacées par badges carrés colorés numérotés | Icônes ONU trop chargées et peu lisibles en petit format | 📋 À documenter |
| 12 | 04/06/26 | Composant — ActionCard | Nouveau layout horizontal (image gauche + contenu droite) au lieu d'image immersive plein fond | Plus lisible, plus flexible, meilleure gestion des dimensions | 📋 À documenter |
| 13 | 04/06/26 | Composant — Tag | 2 variants : light (fond #E8DFD1, texte #143601) + dark (sans fond, texte blanc italique) | Adaptation aux deux contextes : fond clair et fond sombre | 📋 À documenter |
| 14 | 04/06/26 | Navbar — structure finale | Retour à l'option initiale : 'Notre impact' = lien direct + 'Actions éducatives' = lien direct. Abandon du dropdown 'Notre impact'. | Meilleure visibilité pour les enseignants + navigation plus directe | 📋 À documenter |
| 15 | Mai 2026 | Pages — /lieux/:slug | Ajout de la page Lieu (LocationDetail.jsx) : hero, lien retour vers /missions/:slug, description, galerie Carousel | Besoin de zoom sur un lieu partenaire spécifique. Aucun nouveau composant réutilisable nécessaire. | 📋 À documenter |
| 16 | Mai 2026 | Pages — /equipe | Ajout de la page Équipe avec 3 composants séparés dans /components/team/ (option B). Sélection du composant selon le champ category retourné par l'API. | 3 catégories visuellement distinctes nécessitent 3 composants dédiés | 📋 À documenter |
| 17 | Mai 2026 | Composant — TeamMemberCardLarge.jsx | Grande carte rectangulaire pour direction/bureau. Champs : nom/prénom, poste, citation courte (optionnel), icône mail (optionnel). Photo par défaut si absente. | Membres de direction — besoin d'une présentation valorisante avec citation et contact | 📋 À documenter |
| 18 | Mai 2026 | Composant — TeamMemberCardSmall.jsx | Petite carte compacte avec avatar circle pour conseil/equipe_operationnelle. Champs : nom/prénom, poste (une ligne). Avatar neutre par défaut. | Catégories secondaires — affichage compact pour listes potentiellement longues | 📋 À documenter |
| 19 | Mai 2026 | Composant — DelegationCard.jsx | Carte immersive pleine largeur (style MissionCard) pour les délégations. Badge drapeau Unicode ISO 3166-1 alpha-2. Titre + liste membres sur la carte. Pas de bouton. | Délégations = identité géographique forte. Badge drapeau via emoji Unicode — aucune dépendance externe. | 📋 À documenter |
| 20 | 08/06/26 | Tailwind config | Tailwind v4 : pas de tailwind.config.js — configuration via `@theme` dans index.css. Noms sémantiques par rôle : `primary`, `accent`, `accent-green`, `surface`, `surface-mid`, `surface-dark`, `font-heading`, `font-body` | Tailwind v4 installé via @tailwindcss/vite — nouvelle syntaxe de configuration | ✅ Appliquée |
| 21 | 08/06/26 | Button | `px-7` → `px-5` — padding horizontal réduit | Bouton trop large visuellement | 📋 À documenter |
| 22 | 08/06/26 | StatsBar | Fond `surface-mid` remplacé par `primary` (#143601) — chiffres et labels en `surface` | Meilleure séparation visuelle avec les sections adjacentes | 📋 À documenter |
| 23 | 08/06/26 | Navbar | Fond `bg-transparent` — suppression du `bg-primary` temporaire utilisé pendant les tests | Navbar transparente sur le Hero comme prévu dans le Figma | 📋 À documenter |
| 24 | 08/06/26 | Navbar | Icône maison (FaHome) à la place du texte "Accueil" | Cohérence avec le Figma |  📋 À documenter |
| 25 | 08/06/26 | Navbar | Chevrons FaChevronDown ajoutés sur Nos missions, À propos et FR | Indication visuelle des dropdowns — cohérence Figma | 📋 À documenter |
| 26 | 08/06/26 | Button | `uppercase tracking-wider` ajoutés — texte en majuscules | Cohérence avec le Figma | 📋 À documenter |
| 27 | 09/06/26 | Section Partenaires — Home | Fond changé de `surface` (beige) à `primary` (vert foncé) + texte `surface` | Meilleure alternance visuelle des sections — cohérence vert/beige sur la page Accueil | ✅ Appliquée |
| 28 | 10/06/26 | BDD — schema.prisma | `short_description` passé NOT NULL, `description` passé nullable (`String?`) | Cards missions nécessitent toujours une accroche courte — la description longue est réservée à la page détail | ✅ Appliquée |
| 29 | 10/06/26 | BDD — schema.prisma | Ajout champ `type` avec valeur `service_civique` — 2 nouvelles missions seed (service-civique-kenya, service-civique-senegal) | Section service civique sur page /missions avec destinations dynamiques depuis la BDD | ✅ Appliquée |
| 30 | 10/06/26 | Composant — MissionCard.jsx | Ajout props optionnelles `ctaLabel` et `ctaUrl` — permet de personnaliser le bouton CTA selon le contexte (lien externe service civique) | Les missions service civique ne mènent pas vers une page détail interne mais vers le site officiel | ✅ Appliquée |
| 31 | 10/06/26 | utils/missions.js | Création fichier utilitaires partagés : `COUNTRY_IMAGES`, `getDuration`, `TYPE_LABELS` | Évite les doublons entre Home.jsx et Missions.jsx | ✅ Appliquée |
| 32 | 10/06/26 | index.css | Ajout utilities Tailwind v4 : `section-padding`, `section-header`, `section-title`, `section-subtitle` | Uniformisation des espacements et styles de section sur tout le site | ✅ Appliquée |
| 33 | 12/06/26 | TestimonialCard | Hauteur fixe h-[270px] — témoignages limités à 280 caractères (maxLength={280} à ajouter sur textarea du formulaire) | Cohérence visuelle carousel | ✅ Appliquée |
| 34 | 12/06/26 | missionService.js | Formatage témoignages : content → quote, author_name → name, mission.title → mission | Cohérence props TestimonialCard | ✅ Appliquée |
| 35 | 12/06/26 | Composant — LocationCard.jsx | Nouveau composant dans /components/locations/ — card lieu réutilisable sur MissionDetail et Missions | Évite la duplication de code | ✅ Appliquée |
| 36 | 12/06/26 | Composant — FilterChips.jsx | Nouveau composant dans /components/navigation/ — props : filters, active, onChange, variant (light/dark) | Réutilisable sur toutes les pages avec filtres | ✅ Appliquée |
| 37 | 12/06/26 | Composant — AnchorNav.jsx | Nouveau composant dans /components/navigation/ — props : sections, variant (light/dark) | Réutilisable sur pages longues : MissionDetail, LocationDetail | ✅ Appliquée |
| 38 | 12/06/26 | BDD — schema.prisma | Ajout champ image_url (String?) sur table Location + migration | Carousel lieux partenaires avec photos | ✅ Appliquée |
| 39 | 12/06/26 | Seed — toutes missions | Pattern xxxData appliqué sur toutes les missions (Sénégal, Pérou, Sri Lanka, Sumatra) — update: xxxData | Re-seed met tout à jour automatiquement | ✅ Appliquée |
| 40 | 12/06/26 | Navbar | Dropdown "Nos missions" au survol — liste des 5 destinations | Accès direct aux pages détail mission | ✅ Appliquée |
| 41 | 12/06/26 | Carousel | Navigation conditionnelle — chevrons et dots masqués si items ≤ slidesPerView | Évite les contrôles inutiles sur peu d'items | ✅ Appliquée |
| 42 | 15/06/26 | Feature — Dashboard articles | Créer un modèle Article (title, content WYSIWYG, image_url, published_at, status draft/published) + page publique /medias-et-actualites | V2 | 🔵 À faire |
| 43 | 15/06/26 | Feature — Intégration Buffer | Au moment de la publication d'un article dans le dashboard, appel API Buffer pour créer un brouillon de post automatiquement. Nécessite clé API Buffer de la cliente. | V2 | 🔵 À faire |
| 44 | 12/06/26 | Composant — Carousel.jsx | Module Navigation de Swiper v12 cassé en React → navigation custom via `useRef` + boutons externes appelant `slidePrev()`/`slideNext()` | Bug connu de Swiper v12 avec React — le module officiel ne fonctionne pas correctement | ✅ Appliquée |
| 45 | 12/06/26 | Navigation — scroll | `react-scroll` incompatible React 19 → remplacé par `smoothScrollTo` custom (`window.scrollTo({ behavior: 'smooth' })`) | Incompatibilité de version bloquante | ✅ Appliquée |
| 46 | 15/06/26 | Backend — update mission | Méthode **PATCH** retenue (vs PUT) pour la modification de mission — seuls les champs fournis sont mis à jour | Adapté à un dashboard d'édition champ par champ, pas de risque d'écraser un champ non renvoyé | ✅ Appliquée |
| 47 | 15/06/26 | Backend — delete mission | **Soft delete** (`is_active = false`) retenu au lieu d'une suppression réelle | Réversibilité, traçabilité, évite la gestion en cascade des relations (pricing, location, testimonials) | ✅ Appliquée |
| 48 | 15/06/26 | Backend — delete témoignage | **Hard delete** conservé pour les témoignages, contrairement aux missions (soft delete) | Droit à l'oubli RGPD (article 17) — une donnée personnelle doit pouvoir être effacée réellement | ✅ Appliquée |
| 49 | 15/06/26 | schema.prisma — Mission.type | `VALID_TYPES` remplacés : anciens types périmés (`faune_sauvage`...) → taxonomie réelle (`volontariat_individuel`, `service_civique`, `groupe_jeunes`, `conge_solidaire`) | Alignement avec les types réellement utilisés dans le seed | ✅ Appliquée (provisoire — à valider avec la cliente) |
| 50 | 15/06/26 | missionService.js — findBySlug | `findUnique` → `findFirst` + filtre `is_active: true` | Une mission soft-deletée doit aussi disparaître de la page détail publique, pas seulement de la liste | ✅ Appliquée |
| 51 | 19/06/26 | schema.prisma | Nouvelles tables créées : `ActivityReport`, `Delegation`, `MissionReport`, `TeamMember`, `Partner` | Besoin des pages secondaires (équipe, rapports d'activité, délégations internationales, témoignages enrichis) | ✅ Appliquée |
| 52 | 19/06/26 | Testimonials.jsx | Abandon du système d'onglets → filtre unique `vue` intégré dans `FilterSelect` | Simplification de l'UX — un seul composant de filtre au lieu de deux systèmes parallèles | ✅ Appliquée |
| 53 | 22/06/26 | /public/images/ | Réorganisation complète — 10 dossiers thématiques créés, tous les fichiers renommés en kebab-case et déplacés | Structure par contexte métier plus maintenable, cohérence de nommage | ✅ Appliquée |
| 54 | 29/06 → 03/07/26 | schema.prisma — FieldAction | `FieldActionCountry` (relation FK) remplace l'ancien champ `country: String` sur `FieldAction` | `country: string` était fragile et non filtrable proprement — une action peut désormais concerner plusieurs pays | ✅ Appliquée |
| 55 | 29/06 → 03/07/26 | schema.prisma — Location | FK `delegation_id` ajoutée sur `Location` → `Delegation` | Supprime le string matching fragile (`d.lieu === location.name`), source de bugs par typo | ✅ Appliquée |
| 56 | 29/06 → 03/07/26 | Composant — FooterCta.jsx | Nouveau composant dynamique par route, remplaçant `CTASection` sur toutes les pages | Évite la redondance CTASection + FooterCta — un seul point de vérité pour les CTAs de fin de page | ✅ Appliquée |
| 57 | 03/07/26 | Nom du projet | Renommage global "Sens Solidaire" → "Sens Solidaires" — 23 occurrences corrigées (grep + sed) | Nom officiel exact de l'association | ✅ Appliquée |
| 58 | 04/07/26 | Composant — LignesToPuces.jsx | Composant utilitaire créé puis extrait de `MissionDetail.jsx` vers `components/ui/` — transforme un texte multi-lignes (`\n`) en liste à puces | Permet à la cliente de saisir du contenu riche (rôle volontaire, infos santé/admin) sans éditeur WYSIWYG complexe ; extraction nécessaire pour rendre le composant testable unitairement | ✅ Appliquée |
| 59 | 05/07/26 | schema.prisma — MissionReport | Ajout FK optionnelle `mission_id` (+ relation inverse `missionReports[]` sur `Mission`) | `destination`/`type` en texte libre dupliquaient l'information déjà présente sur `Mission` — même anti-pattern déjà corrigé sur `FieldActionCountry`. FK optionnelle car un rapport peut exister sans mission liée (ex : retour d'expérience enseignant) | ✅ Appliquée |
| 60 | 06/11/26 | Planning — tâche 170 (filtres pays) | Pays des filtres `/notre-impact`, `/temoignages` et du dashboard **dérivés des données déjà chargées** par la page (`buildCountryOptions` dans `utils/filters.js`) au lieu d'une nouvelle route publique « pays utilisés » | Les pages chargent déjà toutes leurs données : aucun appel réseau en plus, aucun pays sans résultat, rien à maintenir côté backend. Le dashboard (témoignages paginés côté serveur) dérive ses pays des missions + rapports | ✅ Appliquée |
| 61 | 06/11/26 | Architecture front — `services/api.js` | Découpage en `services/api/` : un fichier par ressource, `client.js` (URL + `authFetch`), `index.js` qui réexporte tout | Fichier de 1 135 lignes ; les 37 imports `from '../services/api'` restent inchangés (résolution automatique de `api/index.js`) | ✅ Appliquée |
| 62 | 06/11/26 | BDD — `Media.file_type` | Nouvelle valeur `youtube` pour les vidéos des articles (lien YouTube stocké dans `file_url`), **sans migration** | `file_type` est un texte libre ; `video` reste réservé aux fichiers vidéo. Lecteur `youtube-nocookie` chargé seulement au clic (RGPD + performance), lien validé des deux côtés (`utils/youtube.js`, dupliqué) | ✅ Appliquée |
| 63 | 06/11/26 | Dashboard — mobile | Barre de navigation **en haut** sur téléphone (Témoignages, Articles, Déconnexion) ; les autres pages affichent « prévue pour un ordinateur » ; liens partagés dans `components/admin/dashboardNav.js` | Avant, aucune navigation ni déconnexion sur mobile. En haut car le bas est occupé par la barre « Annuler / Enregistrer » des formulaires | ✅ Appliquée |
| 64 | 06/11/26 | Dashboard — erreurs | `alert()` remplacés par `ErrorModal` ; textes centralisés dans `utils/adminErrors.js` | Charte du dashboard : vouvoiement, consigne claire, rendu cohérent avec les autres modales | ✅ Appliquée |
| 65 | 06/11/26 | API — gestion des erreurs | Erreurs Prisma traduites dans le gestionnaire global de `app.js` (`utils/prismaErrors.js`) : `P2025` → 404, `P2002` → 409 ; CORS refusé → 403 | Un PATCH / DELETE sur un id inexistant renvoyait 500 sur 8 ressources : corrigé en un seul endroit plutôt que dans chaque service | ✅ Appliquée |
| 66 | 06/11/26 | Stratégie de tests | Tests unitaires séparés (`tests/unit/`, sans base) ; scénario d'intégration commun aux 7 CRUD (`tests/helpers/adminCrud.js`) ; marqueur `jest-test` pour ne jamais toucher aux données réelles ; test de cohérence des règles dupliquées front / back | Les tests d'intégration tournent sur la base de développement qui contient les contenus de la cliente ; le scénario commun évite 7 copies du même fichier | ✅ Appliquée |
| 67 | 08/11/26 | Environnement — Docker | **Docker Engine installé directement dans WSL** au lieu de Docker Desktop ; données transférées par `pg_dump` → comptes recréés (`roles.sql`) → `pg_restore` | Docker Desktop devait rester ouvert en permanence et ralentissait le poste. Même `docker-compose.yml`, mêmes commandes ; restauration réelle documentée dans `sauvegarde-restauration.md` | ✅ Appliquée |
| 68 | 08/11/26 | Qualité — intégration continue (non prévue dans les guides) | **GitHub Actions** : lint, tests, build et tests d'intégration sur une **base PostgreSQL jetable** à chaque push sur `dev-front` / `dev` / `main` ; `main` protégée (pull request + CI verte) | Les tests d'intégration ne tournaient que sur la base de développement (données de la cliente) : la base jetable supprime ce risque et vérifie que les migrations reconstruisent la base depuis zéro (prérequis du déploiement) | ✅ Appliquée |
| 69 | 08/11/26 | SEO — `SEOHead` prévu (tâche 174) | Hook **`useSEO()`** (`hooks/useSEO.js`) au lieu d'un composant `SEOHead` / React Helmet ; aucune dépendance ajoutée | Une ligne en haut de chaque page, appelée avant les `return` de chargement : les pages détail mettent leur titre à jour quand les données arrivent. Met à jour les balises existantes (pas de doublon). Les valeurs Open Graph par défaut restent dans `index.html` pour les robots des réseaux sociaux, qui n'exécutent pas JavaScript | ✅ Appliquée |
| 70 | 08/11/26 | Composant — `Button.jsx` | `Button` rend un lien quand il reçoit `to` (interne, `<Link>`) ou `href` (externe, nouvel onglet) ; les 31 `<a><Button/></a>` remplacés | Un `<button>` dans un `<a>` est du HTML invalide (deux éléments cliquables imbriqués, deux arrêts au clavier) — tâche 173 accessibilité | ✅ Appliquée |
| 71 | 08/11/26 | Performance — chargement des pages (tâche 130) | Pages chargées à la demande (`React.lazy` + `Suspense`, sauf `Home`) ; images du site public en `loading="lazy"` | JavaScript téléchargé à l'arrivée sur le site : 678 Ko → 360 Ko (180 → 110 Ko compressé) ; un visiteur ne télécharge plus le code du dashboard | ✅ Appliquée |
| 72 | 09/12/26 | Mise en production — arbitrages de l'audit du 7 décembre | 14 arbitrages (A1 à A14) : SEC-01 clôturé ; tests isolés avant toute correction ; comptes Administrateur et Service civique, sessions multiples ; VPS OVH avec Docker Compose (Nginx, backend, PostgreSQL) ; sauvegardes nocturnes chiffrées et externes ; traduction en attente de Delphine ; ordre de travail en 20 étapes. Détail : `suivi-mise-en-production.md`, § 2 | Rendre la mise en ligne sûre et transmissible (Gwen est bénévole, l'association reste propriétaire de ses comptes), sans sur-ingénierie | ⏳ En attente |
| 73 | 09/12/26 | Tests d'intégration — isolation (tâche 214) | Base `sensolidaire_test` dans le même serveur PostgreSQL, 2 comptes de test sans droit sur la base de développement, nom de base fixé dans le code, vérification réelle avant tout test, fichiers en dossier temporaire, Resend sans clé et `fetch` bloqué ; mêmes scripts en local et en CI | Les tests locaux tournaient sur les contenus de la cliente, le vrai dossier `uploads/` et le vrai compte admin (audit TEST-01). Pas de nouveau conteneur ni de nouvelle dépendance : réutilise la séparation des comptes de `roles.sql` et les étapes de la CI | 🔵 Réalisée, validation de Gwen attendue |
| 74 | 10/12/26 | Organisation Git simplifiée | Deux branches permanentes : `main` (stable, protégée, PR obligatoire et CI verte) et `dev` (tout le développement). `dev-front` intégrée dans `dev` par avance rapide (aucun commit de fusion, historique conservé), puis `dev-front`, `dev-back` et `fix/audit-securite-aout` supprimées après vérification qu'aucun commit ne leur était propre. Branches temporaires ponctuelles seulement. CI déclenchée sur `dev` et `main`. `dev` protégée (règle GitHub « Protection dev ») : suppression et réécriture de l'historique interdites, push direct autorisé | Gwen développe seule depuis le 18/09/2026 : la séparation front / back n'a plus de sens et ajoutait une fusion `dev-front` → `dev` à chaque session. Une seule branche de travail simplifie aussi la contre-expertise de ChatGPT sur GitHub | ✅ Appliquée |
| 75 | 10/12/26 | Version anglaise — traduction assistée par DeepL (tâche 135) | Traduction à partir des nouveaux textes français (anciens textes anglais de WordPress écartés). Textes fixes de React traduits hors quota API, dans les fichiers de traduction du frontend. Contenus éditoriaux : champs anglais dans le dashboard, « Traduire en anglais » (proposition DeepL, anglais britannique, via Express, clé côté serveur, seulement les champs à traduire ou modifiés, envoyés en entier) puis « Enregistrer » (seul l'enregistré est public, saisie manuelle possible). Site public : bouton FR / EN pour tout visiteur, contenu non traduit affiché en français, aucun appel à DeepL ; dashboard en français. PDF : version anglaise facultative fournie par l'association, sinon PDF français. Calendrier : V1 en français, version anglaise ajoutée après la mise en ligne (**rectifié le 12/12 : avant la mise en ligne, décision 78**). DeepL API Developer (1 million de caractères gratuits), volume mesuré avant la traduction initiale ; quota épuisé = message clair, saisie manuelle maintenue ; offre payante sur décision de Delphine | Version anglaise relue par l'association, sans coût obligatoire ni dépendance bloquante : le site reste utilisable sans DeepL. Clé jamais exposée au navigateur, et aucun quota consommé par les visiteurs | ⏳ À réaliser |
| 76 | 10/12/26 | Base de données — isolation stricte des connexions (arbitrage A15) | `REVOKE CONNECT ON DATABASE sensolidaire FROM PUBLIC` (déjà fait pour `sensolidaire_test`) : seuls `sensolidaire_owner`, `sensolidaire_app` et le super-utilisateur se connectent à la base de développement ; ajouté à `roles.sql` pour la CI et la production ; tests stricts (refus PostgreSQL 42501 exigé) | PostgreSQL accorde par défaut la connexion à tous les comptes : les comptes de test pouvaient ouvrir une session sur la base réelle (sans droit sur ses tables). Moindre privilège, symétrie avec la base de test, constat confirmé par la contre-expertise de ChatGPT | ✅ Appliquée, validée le 11/12/26 (CI, contre-expertise) |
| 77 | 10/12/26 | Tests — verrou de l'environnement de test (arbitrage A16, G7) | Verrou consultatif PostgreSQL (`pg_try_advisory_lock`, une seule clé, base `postgres`) pris avant toute modification par les tests d'intégration, la préparation et la réinitialisation de la base de test ; refus immédiat « Environnement de test occupé par une autre session. » ; base créée « en préparation » jusqu'à la fin de la préparation ; verrou perdu = opération arrêtée ; restes d'une opération tuée détectés (connexions, processus). Règles de travail à deux sessions dans CLAUDE.md | Deux sessions Claude travaillent en même temps sur le même environnement : sans verrou, une session pouvait vider la base ou les fichiers de test de l'autre (faux échecs). Verrou natif de PostgreSQL : libéré même si le processus est tué, sans fichier ni infrastructure en plus ; aucun effet sur l'application | ✅ Appliquée, validée le 11/12/26 (CI, contre-expertise) |
| 78 | 12/12/26 | Version anglaise — calendrier rectifié (tâche 135) | Les textes fixes et les contenus éditoriaux en anglais sont réalisés **avant** la mise en ligne de la V1 (remplace le calendrier de la décision 75). DeepL reste une aide à la traduction dans le dashboard : proposition relue avant enregistrement, saisie manuelle toujours possible. Adresses : français sans préfixe, anglais sous `/en/…` (mêmes chemins) ; témoignages affichés dans leur langue d'origine, sans traduction automatique | Décision de Gwen du 12/12 : site bilingue dès l'ouverture | ⏳ En cours |

---

## Détail des modifications

### Modification 01 — Navbar : Notre impact ▾

**Avant**
- Navbar contenait un lien direct 'Actions éducatives'
- Structure : Accueil · Missions ▾ · À propos ▾ · Actions éducatives · Médias & Actualités · Contact

**Après**
- 'Actions éducatives' remplacé par 'Notre impact ▾' avec deux sous-pages
- Structure : 🏠 · Missions ▾ · À propos ▾ · Notre impact ▾ · Médias & actualités · Contact · FR · Faire un don
- Sous-menu 'Notre impact ▾' : Actions sur le terrain / Éducation & sensibilisation

**Raison**
- 'Notre impact' répond mieux aux besoins des donateurs et entreprises RSE
- Regroupe logiquement les deux types d'actions sous un même chapeau sémantique
- Réduit la charge cognitive de la navbar (6 liens au lieu de 7)

---

### Modification 14 — Structure finale de la navbar

- Retour à l'option initiale : 'Notre impact' = lien direct ET 'Actions éducatives' = lien direct.
- Abandon du dropdown 'Notre impact' décidé en modification 01.
- Raison : meilleure visibilité pour les enseignants + navigation plus directe.

---

### Modification 15 — /lieux/:slug

Page non maquettée dans les documents initiaux. Zoom sur un lieu partenaire, accessible depuis la page mission parente.

**Structure de la page**
- Hero : titre du lieu, accroche courte, photo immersive pleine largeur.
- Lien retour : bouton « ← Retour à la mission [nom] » vers /missions/:slug.
- Description : présentation du lieu et ce que les volontaires y font concrètement.
- Galerie : photos du lieu via le composant Carousel/galerie existant.

**Nouveau composant — LocationDetail.jsx**
- Chemin : `/frontend/src/pages/LocationDetail.jsx`
- Données : `GET /api/locations/:slug` + `GET /api/media?entity_type=location&entity_id=:id` + `GET /api/missions/:mission_id`
- Note : aucun nouveau composant réutilisable nécessaire.

---

### Modifications 16, 17, 18, 19 — /equipe

Trois composants distincts selon la catégorie du membre. Option B retenue : 3 composants séparés dans `/frontend/src/components/team/`.

**TeamMemberCardLarge.jsx** (direction, bureau)
- Grande carte rectangulaire avec photo (paysage ou portrait).
- Champs : Nom/prénom (obligatoire), Poste (obligatoire), Citation courte (optionnel), Icône mail (optionnel).
- Photo par défaut si absente.

**TeamMemberCardSmall.jsx** (conseil, equipe_operationnelle)
- Petite carte compacte avec photo ronde (avatar circle).
- Champs : Nom/prénom (obligatoire), Poste — une ligne courte (obligatoire).
- Avatar neutre par défaut si photo absente.

**DelegationCard.jsx** (delegations)
- Carte immersive pleine largeur — même style que MissionCard.
- Photo de fond immersive avec overlay sombre.
- Badge drapeau rond en haut à gauche (emoji Unicode généré depuis code ISO 3166-1 alpha-2, ex : KE → 🇰🇪).
- Titre de la délégation + liste des membres affichée directement sur la carte. Pas de bouton.
- Props : title (obligatoire), country (obligatoire), members[] (obligatoire), photo (obligatoire).

---

### Modification 20 — Tailwind v4 : configuration via @theme

**Avant** (attendu)
- Fichier `tailwind.config.js` avec `theme.extend.colors`

**Après** (réel)
- Tailwind v4 installé via `@tailwindcss/vite` — pas de `tailwind.config.js`
- Configuration dans `index.css` via le bloc `@theme`

```css
@theme {
  --color-primary:      #143601;
  --color-accent:       #A44A2F;
  --color-accent-green: #2F8A3A;
  --color-surface:      #F8F6F1;
  --color-surface-mid:  #E8DFD1;
  --color-surface-dark: #D9CBB8;
  --font-heading: 'Lora', serif;
  --font-body:    'Source Sans 3', sans-serif;
}
```

**Usage dans les composants**
```jsx
<div className="bg-primary text-surface font-heading">Titre</div>
<button className="bg-accent text-surface font-body">CTA</button>
```

---

### Modification 44 — Carousel.jsx : navigation Swiper custom

**Problème rencontré**
Le module `Navigation` officiel de Swiper v12 ne fonctionne pas correctement dans un contexte React — les flèches précédent/suivant ne réagissent pas de façon fiable.

**Solution retenue**
- `useRef` pointant vers l'instance Swiper
- Boutons HTML externes (hors du module Swiper) appelant directement `swiperRef.current?.slidePrev()` / `slideNext()`

**Impact**
Solution appliquée uniformément dans le composant `Carousel.jsx` réutilisable — tous les carrousels du site en bénéficient sans dupliquer le contournement.

---

### Modification 46, 47, 48 — Stratégie de suppression : PATCH + soft/hard delete

Trois décisions liées, prises ensemble lors du CRUD admin missions (15/06) :

| Ressource | Méthode update | Méthode delete | Justification |
|---|---|---|---|
| Mission | PATCH (partiel) | Soft delete (`is_active`) | Dashboard d'édition champ par champ + réversibilité |
| Témoignage | — | Hard delete | RGPD article 17 (droit à l'oubli) — donnée personnelle |

Cette distinction est une décision d'architecture à part entière : toutes les ressources ne suivent pas la même politique de suppression, et c'est volontaire.

---

### Modification 58 — LignesToPuces : extraction pour testabilité

**Contexte**
Le composant était initialement défini localement (non exporté) à l'intérieur de `MissionDetail.jsx`.

**Problème**
Un composant non exporté ne peut pas être importé isolément dans un fichier de test — impossible de le tester unitairement sans dépendre de tout `MissionDetail`.

**Solution**
Extraction vers `components/ui/LignesToPuces.jsx`, avec `export default`, puis import dans `MissionDetail.jsx`. Permet un test unitaire dédié (`LignesToPuces.test.jsx`).

---

### Modification 59 — MissionReport : ajout de la relation vers Mission

**Avant**
`MissionReport` utilisait deux champs texte libres (`destination`, `type`) sans lien réel avec la table `Mission`.

**Problème identifié**
Anti-pattern déjà rencontré et corrigé sur `FieldAction` : un champ texte dupliquant une information qui existe déjà ailleurs en base, sans contrainte d'intégrité.

**Solution**
Ajout d'une FK optionnelle `mission_id` (nullable) + relation inverse `missionReports: MissionReport[]` sur `Mission`. Nullable car un rapport peut exister sans mission officiellement fichée en base (ex : retour d'expérience déposé par un enseignant).

**Champs `destination`/`type` conservés** : ils deviennent redondants avec `mission.country`/`mission.type` quand `mission_id` est renseigné, mais servent de repli quand ce n'est pas le cas.