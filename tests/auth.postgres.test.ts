import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../services/auth-service/generated/client";
import { PrismaAuthRepository } from "../services/auth-service/src/repository";
import { AuthService, hashToken } from "../services/auth-service/src/auth";
import { config, password } from "./helpers";

// Explicit test database only; never clear the developer's regular DATABASE_URL.
describe.skipIf(!process.env.TEST_DATABASE_URL)(
  "PostgreSQL real: atomicidad, migración y persistencia",
  () => {
    const db = new PrismaClient({
      datasourceUrl: process.env.TEST_DATABASE_URL,
    });
    const repo = new PrismaAuthRepository(db);
    let service: AuthService;
    let now: Date;
    let userId: string;
    beforeAll(async () => {
      await db.$connect();
    });
    afterAll(async () => {
      await db.$disconnect();
    });
    beforeEach(async () => {
      const url = new URL(process.env.TEST_DATABASE_URL!);
      if (!url.pathname.endsWith("_test"))
        throw new Error(
          "TEST_DATABASE_URL debe apuntar a una BD terminada en _test",
        );
      await db.refreshToken.deleteMany();
      await db.usuario.deleteMany();
      const hash = await bcrypt.hash(password, 4);
      now = new Date();
      const user = await db.usuario.create({
        data: { correo: "cliente.a@example.test", passwordHash: hash },
      });
      userId = user.id;
      service = new AuthService(repo, config, hash, () => now);
    });
    it("persiste solo hash y permite exactamente una renovación concurrente", async () => {
      const session = await service.login("cliente.a@example.test", password);
      const stored = await db.refreshToken.findFirstOrThrow();
      expect(stored.tokenHash).toBe(hashToken(session.refreshToken));
      const outcomes = await Promise.allSettled(
        Array.from({ length: 5 }, () => service.refresh(session.refreshToken)),
      );
      expect(outcomes.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect(await db.refreshToken.count({ where: { revocado: false } })).toBe(
        1,
      );
    });
    it("bloquea tras fallos concurrentes y permite acceso después de 15 minutos", async () => {
      await Promise.allSettled(
        Array.from({ length: 6 }, () =>
          service.login("cliente.a@example.test", "incorrect"),
        ),
      );
      const user = await db.usuario.findUniqueOrThrow({
        where: { id: userId },
      });
      expect(user.intentosFallidos).toBe(5);
      expect(user.bloqueadoHasta).not.toBeNull();
      await expect(
        service.login("cliente.a@example.test", password),
      ).rejects.toMatchObject({ status: 401 });
      now = new Date(+now + 900001);
      await expect(
        service.login("cliente.a@example.test", password),
      ).resolves.toHaveProperty("accessToken");
    });
    it("logout y expiración sobreviven a otra instancia del repositorio", async () => {
      const session = await service.login("cliente.a@example.test", password);
      await service.logout(session.refreshToken);
      const other = new AuthService(
        new PrismaAuthRepository(db),
        config,
        "unused",
      );
      await expect(other.refresh(session.refreshToken)).rejects.toMatchObject({
        status: 401,
      });
      const next = await service.login("cliente.a@example.test", password);
      await db.refreshToken.updateMany({ data: { expiraEn: new Date(0) } });
      await expect(other.refresh(next.refreshToken)).rejects.toMatchObject({
        status: 401,
      });
    });
  },
);
