# deploy/docker/backend.Dockerfile
# Image de PRODUCTION du backend (préproduction et VPS) : dépendances de production seulement, lancé par node, compte non root.

# Version de Node : alignée sur les Dockerfiles de développement en attendant la tâche 201 (à changer ici le même jour).
ARG NODE_VERSION=20

FROM node:${NODE_VERSION}-alpine

WORKDIR /app

# npm ci --omit=dev : versions exactes du package-lock.json, sans jest, nodemon ni outils de test
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Code source : l'image est construite depuis une copie propre d'un commit (git archive),
# qui ne contient ni node_modules, ni .env, ni fichiers envoyés
COPY . .

# Client Prisma généré à partir du schéma ; la commande ne se connecte à aucune base
RUN npx prisma generate

# Dossier des fichiers envoyés : monté sur un volume, appartient au compte qui fait tourner l'API
RUN mkdir -p public/uploads && chown -R node:node public/uploads

ENV NODE_ENV=production
USER node
EXPOSE 3000

# Conteneur signalé « unhealthy » s'il ne répond plus (même route que la supervision, tâche 142)
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health > /dev/null || exit 1

CMD ["node", "src/server.js"]
