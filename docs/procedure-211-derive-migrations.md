# Tâche 211 — Remise en cohérence de la dérive des migrations (DB-01)

Procédure préparée le 12 décembre 2026, **répétée avec succès le 12 décembre sur une copie isolée** (voir « Répétition »). **Exécutée le 12 décembre 2026 sur la base de développement**, sur feu vert explicite de Gwen donné juste avant la section 5 (arbitrage G3) : voir « Exécution du 12 décembre » en fin de document.

## 1. Constat (vérifié en lecture seule le 12 décembre)

| Élément | État |
|---|---|
| Migrations du dépôt | 38, empreintes identiques à celles enregistrées dans la base |
| Écart | une migration en plus dans la base : `20260921110313_add_service_civique_destination` (appliquée le 21/09 à 09:03 UTC, hypothèse abandonnée le jour même, jamais commitée) |
| Effet sur la structure | seule différence avec une base reconstruite par `migrate deploy` : la table `ServiceCiviqueDestination` |
| Contenu de la table | 0 ligne, aucune écriture depuis sa création (statistiques 0 / 0 / 0) |
| Dépendances | aucune clé étrangère vers elle, aucune vue ; absente de `schema.prisma` et du code |
| `prisma migrate status` | « up to date » : Prisma ne voit pas l'écart, d'où le risque au transfert vers la production (141) |

Objectif : base locale identique à ce que produit le dépôt, sans perte de donnée, avec un retour arrière possible à chaque étape.

### Répétition du 12 décembre (copie isolée)

Conteneur PostgreSQL 16 jetable (sans port publié), base restaurée depuis un `pg_dump` de la base de développement, identité vérifiée avant chaque écriture (`pg_control_system().system_identifier` différent de celui de la base de développement et de la préproduction). Supprimée après la répétition.

| Contrôle | Résultat |
|---|---|
| Sections 3 à 5 | conformes ; le bloc répond `DO` |
| Structure après correction / base reconstruite par `prisma migrate deploy` | identique |
| Historique | 38 migrations, mêmes noms, empreintes et indicateur d'annulation |
| Nombre de lignes et empreinte de chaque table | inchangés, sauf la table supprimée (vide) et la ligne d'historique |
| Tests d'intégration (base de test, verrou A16) | 280 / 280 |
| Retour arrière ciblé (section 7) | retour exact à l'état initial (structure, droits, historique, lignes) |
| Restauration complète de la sauvegarde dans une base neuve | retour exact à l'état initial |

Enseignements repris ci-dessous :
- `pg_dump` 16.10 et suivants écrivent des lignes `\restrict <clé>` / `\unrestrict <clé>` à clé aléatoire : à exclure de toute comparaison de structure (section 6) ;
- `applied_steps_count` vaut 0 pour les 6 migrations appliquées à la main (SQL puis `migrate resolve`) : normal, Prisma ne s'en sert pas. L'historique se compare sur le nom, l'empreinte (`checksum`) et `rolled_back_at` ;
- après un retour ciblé, la ligne d'historique remise se retrouve en fin de table : seule sa position change, son contenu est identique ;
- le bloc de la section 5 vérifie en plus qu'il s'exécute sur la base de développement (nom et identifiant du serveur).

## 2. Règles

- Une seule session agit sur la base de développement ; l'autre session est prévenue avant et après.
- **Pause de saisie dans le dashboard** de la section 3 à la fin de la section 6 : Gwen est prévenue avant, et Delphine ne saisit rien pendant ce temps (sinon la sauvegarde ne correspond plus à la base).
- Commandes lancées par Gwen, **une par une**, depuis la racine du dépôt, conteneurs démarrés.
- On s'arrête au premier résultat inattendu : rien n'est corrigé « au passage ».
- Les sauvegardes restent dans `backups/` (ignoré par Git), jamais dans le dépôt.

## 3. Sauvegardes (avant toute modification)

```bash
mkdir -p backups
```

Sauvegarde complète de la base (filet de sécurité général) :

```bash
docker compose exec -T postgres pg_dump -U sensolidaire_owner -d sensolidaire > backups/sensolidaire_avant-211_$(date +%Y%m%d_%H%M%S).sql
```

Sauvegarde ciblée de la table (structure et contenu, pour la remettre seule) :

```bash
docker compose exec -T postgres pg_dump -U sensolidaire_owner -d sensolidaire -t '"ServiceCiviqueDestination"' > backups/211_table_ServiceCiviqueDestination.sql
```

Copie de la ligne d'historique Prisma :

```bash
docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -c "COPY (SELECT * FROM _prisma_migrations WHERE migration_name = '20260921110313_add_service_civique_destination') TO STDOUT" > backups/211_ligne_prisma_migrations.tsv
```

Contrôle des sauvegardes (fichiers non vides, table et ligne présentes) :

```bash
ls -l backups/
grep -c "CREATE TABLE" backups/sensolidaire_avant-211_*.sql
grep "CREATE TABLE" backups/211_table_ServiceCiviqueDestination.sql
wc -l backups/211_ligne_prisma_migrations.tsv
```

Attendu : sauvegarde complète de plus de 20 tables, une ligne `CREATE TABLE public."ServiceCiviqueDestination"`, exactement **1** ligne d'historique.

## 4. Vérifications avant

Identité de la base visée (attendu : `sensolidaire|7705876922029621281`) :

```bash
docker compose exec -T postgres psql -U postgres -d sensolidaire -At -c "SELECT current_database(), system_identifier FROM pg_control_system();"
```

Historique Prisma, gardé pour comparer après (attendu : 39 lignes, dont la migration en trop) :

```bash
docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -At -c "SELECT migration_name, checksum, rolled_back_at IS NULL FROM _prisma_migrations ORDER BY migration_name;" > backups/211_historique_avant.txt
wc -l backups/211_historique_avant.txt
```

Nombre de lignes de chaque table, gardé pour comparer après :

```bash
echo "SELECT format('SELECT %L, count(*) FROM public.%I', tablename, tablename) FROM pg_tables WHERE schemaname = 'public' ORDER BY 1 \gexec" | docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -At > backups/211_comptes_avant.txt
```

Table toujours vide et sans dépendance (attendu : `0`, puis aucune ligne) :

```bash
docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -c 'SELECT count(*) FROM "ServiceCiviqueDestination";'
docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -c "SELECT conname, conrelid::regclass FROM pg_constraint WHERE confrelid = '\"ServiceCiviqueDestination\"'::regclass;"
```

## 5. Exécution (une seule transaction)

**Feu vert de Gwen requis ici**, après lecture des résultats des sections 3 et 4.

Le bloc s'annule entièrement si la base n'est pas la base de développement, si la table contient une ligne, si une dépendance empêche la suppression (pas de `CASCADE`) ou si la ligne d'historique n'est pas trouvée exactement une fois.

```bash
docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -v ON_ERROR_STOP=1 <<'EOF'
DO $$
DECLARE n integer;
BEGIN
  -- Garde-fou : uniquement la base de développement (nom et identifiant du serveur vérifiés en section 4)
  IF current_database() <> 'sensolidaire'
     OR (SELECT system_identifier FROM pg_control_system()) <> 7705876922029621281 THEN
    RAISE EXCEPTION 'Base inattendue : arrêt, rien n''est modifié.';
  END IF;
  IF EXISTS (SELECT 1 FROM "ServiceCiviqueDestination") THEN
    RAISE EXCEPTION 'Table non vide : arrêt, rien n''est modifié.';
  END IF;
  DROP TABLE "ServiceCiviqueDestination";
  DELETE FROM _prisma_migrations WHERE migration_name = '20260921110313_add_service_civique_destination';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 1 THEN
    RAISE EXCEPTION 'Ligne d''historique trouvée % fois : arrêt, rien n''est modifié.', n;
  END IF;
END $$;
EOF
```

Attendu : `DO`. Toute autre réponse : rien n'a changé, on s'arrête et on analyse.

## 6. Vérifications après

1. Historique Prisma (attendu : « Database schema is up to date », 38 migrations ; puis seule la ligne de la migration en trop disparaît) :
   ```bash
   docker compose exec backend npx prisma migrate status
   docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -At -c "SELECT migration_name, checksum, rolled_back_at IS NULL FROM _prisma_migrations ORDER BY migration_name;" > backups/211_historique_apres.txt
   diff backups/211_historique_avant.txt backups/211_historique_apres.txt
   ```
2. Structure identique à une base reconstruite par le dépôt (attendu : aucune différence). La base de test est construite par `migrate deploy` ; la préparer d'abord si besoin (`bash backend/scripts/reset-test-db.sh`, verrou A16) :
   ```bash
   docker compose exec -T postgres pg_dump -U postgres -d sensolidaire --schema-only --no-owner --no-privileges > backups/211_structure_dev.sql
   docker compose exec -T postgres pg_dump -U postgres -d sensolidaire_test --schema-only --no-owner --no-privileges > backups/211_structure_test.sql
   diff <(grep -v -e '^--' -e '^\\restrict' -e '^\\unrestrict' backups/211_structure_dev.sql) <(grep -v -e '^--' -e '^\\restrict' -e '^\\unrestrict' backups/211_structure_test.sql)
   ```
3. Aucune donnée perdue (attendu : seule la ligne `ServiceCiviqueDestination|0` disparaît) :
   ```bash
   echo "SELECT format('SELECT %L, count(*) FROM public.%I', tablename, tablename) FROM pg_tables WHERE schemaname = 'public' ORDER BY 1 \gexec" | docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -At > backups/211_comptes_apres.txt
   diff backups/211_comptes_avant.txt backups/211_comptes_apres.txt
   ```
4. Application : tests d'intégration (`docker exec sensolidaire_backend npm run test:integration`), puis site public et dashboard ouverts, une mission affichée et modifiée sans erreur.

Clôture : DB-01 mis à jour dans `docs/suivi-mise-en-production.md`, 211 cochée dans `docs/planning.md`. Les fichiers `backups/211_*` et la sauvegarde complète sont gardés jusqu'à la mise en production.

## 7. Retour arrière

- **Échec à l'étape 5** : la transaction est annulée d'elle-même, rien à restaurer.
- **Problème constaté après l'étape 5, retour ciblé** : remettre la table, puis la ligne d'historique.
  ```bash
  docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -v ON_ERROR_STOP=1 < backups/211_table_ServiceCiviqueDestination.sql
  docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -v ON_ERROR_STOP=1 -c "COPY _prisma_migrations FROM STDIN" < backups/211_ligne_prisma_migrations.tsv
  ```
  Contrôle : la table existe de nouveau (0 ligne), l'étape 4 donne les mêmes comptes qu'avant et l'historique les mêmes lignes (`diff` sur `211_historique_avant.txt`) ; testé lors de la répétition.
- **Problème plus large** : restaurer la sauvegarde complète selon `docs/sauvegarde-restauration.md` (restauration d'abord testée dans une base dédiée, jamais directement sur `sensolidaire`).

## 8. Exécution du 12 décembre

Saisie du dashboard en pause, session Préproduction prévenue avant et après.

| Étape | Résultat |
|---|---|
| Sections 3 et 4 | sauvegardes conformes et restaurées avec succès dans un conteneur jetable (contenu, historique, structure identiques ; retour ciblé testé) ; table vide, aucune dépendance, 39 lignes d'historique |
| Revalidation juste avant la section 5 | même base (nom et identifiant), contenu, comptes et historique inchangés depuis les sauvegardes |
| Section 5 | `DO` : transaction validée |
| Historique | `prisma migrate status` « Database schema is up to date », 38 migrations ; seule la ligne `20260921110313_add_service_civique_destination` a disparu |
| Structure | identique à une base neuve construite par `prisma migrate deploy` (hors lignes vides de l'en-tête de `pg_dump`). Comparée à `sensolidaire_test`, seule différence : le commentaire par défaut du schéma `public`, absent de la base de test recréée par son script (sans lien avec les migrations) |
| Données | 19 tables de contenu : mêmes comptes et mêmes empreintes de contenu |
| Tests d'intégration | 285 / 285 |
| Application | API, plan du site (94 entrées) et pages FR / EN répondent |

Relevés gardés dans `backups/211_*` (historique, comptes, structures avant / après).

