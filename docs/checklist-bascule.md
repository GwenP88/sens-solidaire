# Checklist de bascule : avant et après la mise en production

Vérifications de la bascule de WordPress vers le nouveau site. Complète la checklist de mise en ligne de `suivi-mise-en-production.md` (§ 9) pour la préproduction, le transfert des contenus et le référencement.

*Créé le 12 décembre 2026. Toute intervention sur OVH, le VPS, le DNS ou le site actuel se fait sur feu vert de Gwen.*

---

## Avant la bascule

### Préproduction et données
- [ ] Commit candidat identifié, préproduction reconstruite depuis ce commit (`preprod-snapshot.sh`)
- [ ] Schéma candidat : `copie-base-travail.sh` accepte la copie (migrations identiques au commit)
- [ ] Répétition du transfert validée dans une instance vide (`restauration.sh` : lignes, migrations, fichiers, compteurs)
- [ ] Recette FR / EN complète (`recette-fr-en.md`), pages anglaises relues par Delphine
- [ ] Sauvegarde puis restauration testées sur le VPS, alerte d'échec testée (210)
- [ ] Gel de la saisie annoncé ; **dernière copie** de la base de travail avec `liens_wordpress=0`

### Fichiers indépendants de WordPress
- [ ] Aucun lien `/wp-content/` ni `sensolidaire.org/…` dans la base (manifeste de la dernière copie)
- [ ] Aucun lien vers l'ancien site dans le code du frontend
- [ ] Chaque photo et chaque PDF cité en base répond 200 depuis le nouveau site (inventaire des fichiers de la copie)
- [ ] Test : site de préproduction parcouru **sans accès à `www.sensolidaire.org`** (ex. domaine bloqué dans le fichier hosts du poste), aucune image ni PDF manquant

### Référencement
- [ ] Décisions D1 à D11 tranchées (`seo-migration-wordpress.md`), redirections complétées (pages anglaises, PDF)
- [ ] `bash deploy/scripts/verifier-redirections.sh` : 0 écart en préproduction, avec les contenus réels (destination = la bonne page, pas seulement un code 200)
- [ ] Aucune redirection vers l'accueil ; aucune chaîne de redirections
- [ ] `sitemap.xml` généré, `robots.txt` avec la ligne `Sitemap:`
- [ ] Titres et descriptions des pages principales relus ; une seule balise canonique par page
- [ ] Si D2 : `hreflang` vérifié sur les pages traduites (grille H1 à H4)
- [ ] Exports Search Console conservés (pages, requêtes) pour comparer après la bascule
- [ ] Préproduction toujours privée (non accessible depuis Internet)

### Configuration de production
- [ ] Secrets de production générés à neuf, hors Git (140)
- [ ] CORS de production limité au domaine (204) ; IP réelle des visiteurs (202)
- [ ] Domaine de référence `www.sensolidaire.org`, `sensolidaire.org` → 301 (D11), HTTPS actif sur les deux
  - Indispensable aussi pour la balise canonique : l'application la calcule depuis l'adresse affichée (`useSEO`). Sans cette 301, une page ouverte sur `sensolidaire.org` déclarerait une canonique sans www.
  - La 301 conserve le chemin et couvre `http://` et `https://` (`http://sensolidaire.org/missions` → `https://www.sensolidaire.org/missions`, en un seul saut).
- [ ] Messagerie du domaine vérifiée **avant** toute modification DNS (enregistrements MX, SPF, DKIM conservés). Domaine, DNS et messagerie sont chez **IONOS** (constat public du 12 décembre), le site chez OVH : la modification DNS se fera dans l'espace IONOS
- [ ] Durée de vie (TTL) des enregistrements DNS réduite la veille, valeurs actuelles notées pour le retour arrière
- [ ] WordPress conservé intact (fichiers et base sauvegardés) pour le retour arrière

## Après la bascule (le jour même)

- [ ] `https://www.sensolidaire.org/` et `https://sensolidaire.org/` : nouveau site, certificat valide
- [ ] `bash deploy/scripts/tester-domaine.sh public` : 0 écart (redirection vers www en un seul saut, chemin et paramètres conservés ; version locale testée le 12 décembre : 12 contrôles, 0 écart)
- [ ] Canonique et `hreflang` d'une page = adresses en www ; `/sitemap.xml` répond et ne contient que des adresses en www
- [ ] Adresse de forme inconnue → 404 ; `/admin` → en-tête `X-Robots-Tag: noindex`
- [ ] `/missions/mission-inexistante` → page « introuvable », 200 et `noindex` (limite acceptée, pas un écart ; chantier rouvert seulement si une redirection de lancement est touchée)
- [ ] Pages publiques **indexables** : aucun `noindex` (balise ni en-tête `X-Robots-Tag`), `robots.txt` correct, canonique sur `https://www.sensolidaire.org/…`
- [ ] `bash deploy/scripts/verifier-redirections.sh https://www.sensolidaire.org` : 0 écart
- [ ] Les 10 anciennes adresses les plus visitées (Search Console) arrivent sur la bonne page
- [ ] Photos et PDF : ouverture d'un échantillon par type (missions, équipe, partenaires, rapports d'activité, rapports de mission, fiches Éducation, articles)
- [ ] Sélecteur FR / EN et parcours « P » de la recette
- [ ] Formulaire de contact reçu par l'association (209) ; envoi de témoignage
- [ ] Connexion au dashboard ; `/admin` en `noindex`
- [ ] E-mails du domaine reçus et envoyés normalement
- [ ] Sauvegarde de la première nuit présente hors du serveur
- [ ] Search Console : sitemap envoyé ; inspection de l'accueil et d'une fiche mission

## Après la bascule (4 à 6 semaines)

- [ ] Search Console chaque semaine : erreurs 404, pages exclues, couverture, clics par rapport aux exports d'avant
- [ ] Nouvelles 404 fréquentes : ajouter la redirection exacte si un équivalent existe
- [ ] Fin de période d'observation : décision de Gwen sur l'arrêt de l'hébergement WordPress (copie archivée conservée)
