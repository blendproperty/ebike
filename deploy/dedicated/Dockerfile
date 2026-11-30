FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY fitcoo.js fleet-link.js fleet-server.js precinct.js ./
COPY deploy/broker.js deploy/broker.js
USER node
CMD ["node", "fleet-server.js"]
