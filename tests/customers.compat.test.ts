import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import type { Server } from "node:http";
import request from "supertest";
import { AuthService } from "../services/auth-service/src/auth";
import { createAuthApp } from "../services/auth-service/src/app";
import { createGatewayApp } from "../gateway/src/app";
import { config, MemoryRepository, password } from "./helpers";

// Optional compatibility against the real implementation from Gustavo's branch.
// Set CUSTOMERS_APP_PATH to its compiled src/infrastructure/http/app module.
describe.skipIf(!process.env.CUSTOMERS_APP_PATH)(
  "Auth → Gateway → Customers de Gustavo",
  () => {
    let customers: Server,
      auth: Server,
      gateway: ReturnType<typeof createGatewayApp>;
    const idA = "11111111-1111-4111-8111-111111111111",
      idB = "22222222-2222-4222-8222-222222222222";
    beforeAll(async () => {
      const require = createRequire(__filename);
      const { createApp } = require(process.env.CUSTOMERS_APP_PATH!);
      const customerRepository = {
        async findByUsuarioId(id: string) {
          if (![idA, idB].includes(id)) return null;
          return {
            id:
              id === idA
                ? "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
                : "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
            usuarioId: id,
            razonSocial:
              id === idA ? "Envases del Valle" : "Plásticos Pacífico",
            nit: id === idA ? "900123456-7" : "800987654-3",
            nombreContacto: "Prueba",
            telefono: null,
            correoContacto: null,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
            direcciones: [],
          };
        },
      };
      const customersApp = createApp({
        customerRepository,
        config: { AUTH_MODE: "jwt", JWT_SECRET: config.JWT_SECRET },
      });
      const repo = new MemoryRepository();
      const user = await repo.addUser({ id: idA });
      await repo.addUser({ id: idB, correo: "cliente.b@example.test" });
      const authApp = createAuthApp(
        new AuthService(repo, config, user.passwordHash),
        repo,
      );
      customers = await new Promise<Server>((resolve) => {
        const server = customersApp.listen(0, "127.0.0.1", () =>
          resolve(server),
        );
      });
      auth = await new Promise<Server>((resolve) => {
        const server = authApp.listen(0, "127.0.0.1", () => resolve(server));
      });
      const url = (server: Server) => {
        const a = server.address();
        if (!a || typeof a === "string") throw Error();
        return "http://127.0.0.1:" + a.port;
      };
      gateway = createGatewayApp({
        ...config,
        AUTH_URL: url(auth),
        CUSTOMERS_URL: url(customers),
        CATALOG_URL: url(customers),
        UPSTREAM_TIMEOUT_MS: 3000,
      });
    });
    afterAll(async () => {
      for (const server of [auth, customers])
        if (server) {
          server.closeAllConnections();
          await new Promise<void>((resolve) => server.close(() => resolve()));
        }
    });
    it("login emite un token aceptado por Customers y conserva aislamiento A/B", async () => {
      for (const [email, id, other] of [
        ["cliente.a@example.test", idA, idB],
        ["cliente.b@example.test", idB, idA],
      ]) {
        const login = await request(gateway)
          .post("/auth/login")
          .send({ email, password })
          .expect(200);
        const profile = await request(gateway)
          .get("/customers/me?usuario_id=" + other)
          .set("Authorization", "Bearer " + login.body.accessToken)
          .set("x-user-id", other)
          .set("x-user-role", "administrador")
          .expect(200);
        expect(profile.body.data.usuarioId).toBe(id);
        expect(JSON.stringify(profile.body)).not.toContain(other);
      }
    });
  },
);
