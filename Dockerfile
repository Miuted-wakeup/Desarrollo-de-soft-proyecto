FROM node:22-bookworm-slim

WORKDIR /app

ARG WORKSPACE
ARG PRISMA_SCRIPT=""
ARG PORT

ENV NODE_ENV=production
ENV WORKSPACE=${WORKSPACE}

COPY . .

RUN npm ci --include=dev --fetch-retries=5 --fetch-timeout=300000

RUN npm run build -w @mapromet/platform \
    && if [ -n "$PRISMA_SCRIPT" ]; then \
         DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build" \
         npm run "$PRISMA_SCRIPT" -w "$WORKSPACE"; \
       fi \
    && npm run build -w "$WORKSPACE"
EXPOSE ${PORT}

CMD ["sh", "-c", "npm run start -w \"$WORKSPACE\""]
