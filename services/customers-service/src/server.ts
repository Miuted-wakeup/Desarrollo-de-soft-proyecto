import "dotenv/config";
import { loadConfig } from "./config/env";
import { createApp } from "./infrastructure/http/app";
import { createPrismaClient } from "./infrastructure/persistence/prisma-client";
import { PrismaCustomerRepository } from "./infrastructure/persistence/prisma-customer.repository";

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const prisma = createPrismaClient(config.DATABASE_URL);
  const customerRepository = new PrismaCustomerRepository(prisma);
  const app = createApp({
    customerRepository,
    config,
    readinessCacheTtlMs: config.READINESS_CACHE_MS,
    checkReadiness: async () => {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    },
  });

  const server = app.listen(config.PORT, () => {
    console.log(`[customers-service] Listening on http://localhost:${config.PORT}`);
    console.log(`[customers-service] Swagger UI available at http://localhost:${config.PORT}/docs`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[customers-service] Received ${signal}, shutting down...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  console.error("[customers-service] Fatal startup error:", error);
  process.exit(1);
});
