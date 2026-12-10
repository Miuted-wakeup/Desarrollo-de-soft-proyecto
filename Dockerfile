FROM node:22-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
COPY packages/platform/package.json packages/platform/
COPY gateway/package.json gateway/
COPY services/auth-service/package.json services/auth-service/
COPY services/customers-service/package.json services/customers-service/
COPY services/catalog-service/package.json services/catalog-service/
COPY services/orders-service/package.json services/orders-service/
COPY services/requests-service/package.json services/requests-service/
RUN npm ci
COPY . .
RUN npm run generate && npm run build
FROM build AS migration
USER node
CMD ["npm", "run", "db:migrate"]
FROM build AS runtime
RUN npm prune --omit=dev
ENV NODE_ENV=production
USER node
CMD ["node", "gateway/dist/server.js"]
