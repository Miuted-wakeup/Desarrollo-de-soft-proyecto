import { PrismaClient } from "../generated/client";
import { createApp } from "./app";
import { loadEnv } from "./config/env";
import { PrismaOrderRepository } from "./infrastructure/prisma/prismaOrderRepository";

const env = loadEnv();
const prisma = new PrismaClient();

const app = createApp({
  repo: new PrismaOrderRepository(prisma),
  auth: {
    jwtSecret: env.JWT_SECRET,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    customersUrl: env.CUSTOMERS_URL,
  },
  ping: async () => {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  },
});

const server = app.listen(env.PORT, () => {
  console.log(`orders-service escuchando en :${env.PORT}`);
});

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
