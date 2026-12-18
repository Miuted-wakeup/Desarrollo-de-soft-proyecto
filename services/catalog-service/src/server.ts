import "dotenv/config";
import { loadConfig } from "./config/env";
import { createApp } from "./infrastructure/http/app";
import { PrismaCatalogRepository } from "./infrastructure/persistence/prisma-catalog.repository";
import { createPrismaClient } from "./infrastructure/persistence/prisma-client";

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const prisma = createPrismaClient(config.DATABASE_URL);
  const catalogRepository = new PrismaCatalogRepository(prisma);
  const app = createApp({
    catalogRepository,
    config,
    readinessCacheTtlMs: config.READINESS_CACHE_MS,
    checkReadiness: async () => {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    },
  });

  const server = app.listen(config.PORT, () => {
    console.log(`[catalog-service] Listening on http://localhost:${config.PORT}`);
    console.log(`[catalog-service] Swagger UI available at http://localhost:${config.PORT}/docs`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[catalog-service] Received ${signal}, shutting down...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  console.error("[catalog-service] Fatal startup error:", error);
  process.exit(1);
});
