# Commandes courantes — Sens Solidaires

Démarrage et arrêt de l'environnement, Git, tests et base de données. Toutes les commandes se lancent depuis la racine du dépôt (`~/sens-solidaire`).

---

## Démarrage

1. **Ouvrir le terminal WSL.** Docker est installé directement dans WSL et démarre avec lui. Vérifier avec `docker ps` (pas d'erreur = Docker est prêt).

2. **Démarrer les conteneurs :**
   ```bash
   docker compose up -d
   ```

| Service | Adresse |
|---|---|
| Site | http://localhost:5173 |
| API | http://localhost:3001 |
| Base PostgreSQL | port 5432 (dans Docker, rien à lancer à part) |

> Ne jamais lancer `npm run dev` sur la machine quand Docker tourne (un second serveur prendrait le port 5174).
>
> Erreur « ports are not available … 5432 » : le PostgreSQL installé dans WSL tourne. L'arrêter avec `sudo systemctl stop postgresql`.

---

## Montrer le site à distance (ngrok)

Dans un terminal séparé :

```bash
ngrok http 5173
```

- L'adresse ngrok change à chaque relance de ngrok.
- Si elle change, mettre à jour `allowedHosts` dans `frontend/vite.config.js` :
  ```javascript
  allowedHosts: ['nouvelle-adresse.ngrok-free.dev']
  ```
  puis redémarrer : `docker compose restart frontend`.
- Le proxy de Vite transmet `/api` au backend : un seul tunnel suffit.

---

## Arrêt

```bash
docker compose stop
```

Les données restent dans le volume Docker.

> **Jamais `docker compose down -v`** : l'option `-v` supprime la base de données, avec tous les contenus saisis dans le dashboard.

---

## Git

Deux branches permanentes : `main` (version stable, protégée) et `dev` (tout le développement). Une branche temporaire seulement si un chantier le justifie.

**Commits thématiques sur `dev`** (un commit par changement logique) :
```bash
git add <fichiers concernés>
git commit -m "type(portée): description"
git push origin dev
```

La CI GitHub Actions se lance à chaque push (onglet **Actions** du dépôt) : attendre la coche verte. Pousser après chaque commit : la contre-expertise sur GitHub ne voit que ce qui est poussé.

**Vers `main`** : contrôle des dépendances d'abord :
```bash
docker exec sensolidaire_backend npm audit
docker exec sensolidaire_frontend npm audit
```

`main` est protégée, pas de push direct. Sur GitHub : **Pull requests → New pull request**, base `main` ← compare `dev`, attendre la CI verte, **Merge pull request** (ou `gh pr create --base main --head dev`). Puis en local :
```bash
git checkout main
git pull
git checkout dev
```

---

## Tests

```bash
# Tests unitaires du backend (sans base)
docker exec sensolidaire_backend npm run test:unit

# Tests du frontend
docker exec sensolidaire_frontend npm run test:run

# Tests d'intégration du backend (base de test sensolidaire_test, jamais la base de développement)
docker exec sensolidaire_backend npm run test:integration

# Créer ou réinitialiser la base de test (1re fois, ou après une nouvelle migration)
bash backend/scripts/reset-test-db.sh
```

Première mise en place de la base de test (fichier `backend/.env.test`) : [`backend/README.md`](../backend/README.md#base-de-test-tests-dintégration-tâche-214).

---

## Base de données

Prisma Studio ne fonctionne pas dans Docker avec Prisma 7 : tout passe par `psql`.

### Se connecter
```bash
docker compose exec postgres psql -U postgres -d sensolidaire
```

### Explorer (une fois connecté)
```sql
\dt                          -- liste des tables
\d "NomTable"                -- structure d'une table
SELECT * FROM "Mission";     -- contenu d'une table
\q                           -- quitter
```
Les noms de tables sont sensibles à la casse : toujours entre guillemets doubles.

### Modifier ou supprimer une ligne
```sql
UPDATE "TeamMember" SET role = 'Nouveau rôle' WHERE id = 1;
DELETE FROM "TeamMember" WHERE id = 1;
```
Sans `WHERE`, la commande touche **toutes** les lignes de la table.

### Sauvegarder et restaurer

Voir [`sauvegarde-restauration.md`](./sauvegarde-restauration.md). Le volume Docker n'est pas une sauvegarde.

### Compte administrateur

Le seed crée ou met à jour le compte `admin@sensolidaire.org` (mot de passe `ADMIN_PASSWORD` de `backend/.env`). Il ne touche à aucun contenu.
```bash
docker exec sensolidaire_backend npm run seed
```

### Migrations

Procédure en SQL (pas de `prisma migrate dev`) : voir [`backend/README.md`](../backend/README.md#migrations--procédure-en-sql).
