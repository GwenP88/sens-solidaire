# deploy/docker/frontend.Dockerfile
# Image de PRODUCTION du site : compile React avec Vite, puis Nginx sert les fichiers compilés (aucun Node.js en fonctionnement).

ARG NODE_VERSION=20

# ── Étape 1 : compilation ────────────────────────────────────────────────────
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# L'API est appelée en relatif (/api, /uploads) : aucune adresse de serveur n'est figée dans la compilation
RUN npm run build

# ── Étape 2 : service par Nginx ──────────────────────────────────────────────
FROM nginx:1.28-alpine
# La configuration du site (deploy/nginx/site.conf) est montée par Docker Compose, en lecture seule
RUN rm /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
