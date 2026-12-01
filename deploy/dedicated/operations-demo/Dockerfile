FROM node:24-alpine AS assets
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:24-alpine
WORKDIR /app
COPY --from=assets /app/node_modules/leaflet ./node_modules/leaflet
COPY deploy/dedicated/operations-demo/server.cjs deploy/dedicated/operations-demo/model.cjs deploy/dedicated/operations-demo/*.html deploy/dedicated/operations-demo/*.js deploy/dedicated/operations-demo/*.css ./
USER node
CMD ["node", "server.cjs"]
