import "dotenv/config";
import { loadConfig } from "./config/env";
import { createApp } from "./infrastructure/http/app";
import { createPrismaClient } from "./infrastructure/persistence/prisma-client";
import { PrismaRequestRepository } from "./infrastructure/persistence/prisma-request.repository";

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const prisma = createPrismaClient(config.DATABASE_URL);
  const requestRepository = new PrismaRequestRepository(prisma);
  const app = createApp({
    requestRepository,
    config,
    readinessCacheTtlMs: config.READINESS_CACHE_MS,
    checkReadiness: async () => {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    },
  });

  const server = app.listen(config.PORT, () => {
    console.log(`[requests-service] Listening on http://localhost:${config.PORT}`);
    console.log(`[requests-service] Swagger UI available at http://localhost:${config.PORT}/docs`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[requests-service] Received ${signal}, shutting down...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  console.error("[requests-service] Fatal startup error:", error);
  process.exit(1);
});
