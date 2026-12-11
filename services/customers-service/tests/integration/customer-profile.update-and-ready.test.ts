import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import type { Customer, UpdateCustomerProfileInput } from "../../src/domain/entities/customer";
import type { CustomerRepository } from "../../src/domain/repositories/customer-repository";
import { createApp } from "../../src/infrastructure/http/app";

const TEST_JWT_SECRET = "test-jwt-secret-key-min-32-characters-long";
const TEST_ISSUER = "mapromet-auth";
const TEST_AUDIENCE = "mapromet-portal";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const USER_WITHOUT_PROFILE = "33333333-3333-4333-8333-333333333333";
const ADMIN_USER = "99999999-9999-4999-8999-999999999999";

class MutableInMemoryCustomerRepository implements CustomerRepository {
  private readonly store = new Map<string, Customer>([
    [
      USER_A,
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        usuarioId: USER_A,
        razonSocial: "Envases Industriales del Valle S.A.S.",
        nit: "900123456-7",
        nombreContacto: "Laura Gómez",
        telefono: "+57 310 555 0101",
        correoContacto: "compras@envasesvalle.com",
        creadoEn: new Date("2026-11-01T10:00:00.000Z"),
        actualizadoEn: new Date("2026-11-10T12:00:00.000Z"),
        direcciones: [],
      },
    ],
    [
      USER_B,
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        usuarioId: USER_B,
        razonSocial: "Distribuidora Plástica Pacífico Ltda.",
        nit: "800987654-3",
        nombreContacto: "Carlos Mendoza",
        telefono: "+57 315 555 0202",
        correoContacto: "logistica@plasticopacifico.com",
        creadoEn: new Date("2026-11-02T10:00:00.000Z"),
        actualizadoEn: new Date("2026-11-11T12:00:00.000Z"),
        direcciones: [],
      },
    ],
  ]);

  async findByUsuarioId(usuarioId: string): Promise<Customer | null> {
    return this.store.get(usuarioId) ?? null;
  }

  async updateByUsuarioId(
    usuarioId: string,
    data: UpdateCustomerProfileInput
  ): Promise<Customer | null> {
    const current = this.store.get(usuarioId);
    if (!current) {
      return null;
    }

    const updated: Customer = {
      ...current,
      ...(data.nombreContacto !== undefined ? { nombreContacto: data.nombreContacto } : {}),
      ...(data.telefono !== undefined ? { telefono: data.telefono } : {}),
      ...(data.correoContacto !== undefined ? { correoContacto: data.correoContacto } : {}),
      actualizadoEn: new Date("2026-12-11T17:00:00.000Z"),
    };

    this.store.set(usuarioId, updated);
    return updated;
  }
}

function signAdr005Token(
  payload: Record<string, unknown>,
  options: { issuer?: string; audience?: string } = {}
): string {
  return jwt.sign(payload, TEST_JWT_SECRET, {
    algorithm: "HS256",
    issuer: options.issuer ?? TEST_ISSUER,
    audience: options.audience ?? TEST_AUDIENCE,
    expiresIn: "15m",
  });
}

describe("PATCH /customers/me, /ready & ADR-005 JWT claims (T3T1-146 / ADR-005)", () => {
  it("exposes GET /ready returning 200 when ready and 503 NOT_READY when DB fails", async () => {
    const readyApp = createApp({
      customerRepository: new MutableInMemoryCustomerRepository(),
      config: {
        AUTH_MODE: "jwt",
        JWT_SECRET: TEST_JWT_SECRET,
      },
      checkReadiness: async () => true,
    });

    const okRes = await request(readyApp).get("/ready");
    expect(okRes.status).toBe(200);
    expect(okRes.body).toEqual({ status: "ok", service: "customers-service" });

    const notReadyApp = createApp({
      customerRepository: new MutableInMemoryCustomerRepository(),
      config: {
        AUTH_MODE: "jwt",
        JWT_SECRET: TEST_JWT_SECRET,
      },
      checkReadiness: async () => false,
    });

    const failRes = await request(notReadyApp).get("/ready");
    expect(failRes.status).toBe(503);
    expect(failRes.body.error.code).toBe("NOT_READY");

    const throwReadyApp = createApp({
      customerRepository: new MutableInMemoryCustomerRepository(),
      config: {
        AUTH_MODE: "jwt",
        JWT_SECRET: TEST_JWT_SECRET,
      },
      checkReadiness: async () => {
        throw new Error("Connection refused");
      },
    });

    const throwRes = await request(throwReadyApp).get("/ready");
    expect(throwRes.status).toBe(503);
    expect(throwRes.body.error.code).toBe("NOT_READY");
  });

  it("enforces JWT_ISSUER and JWT_AUDIENCE when configured (ADR-005)", async () => {
    const strictApp = createApp({
      customerRepository: new MutableInMemoryCustomerRepository(),
      config: {
        AUTH_MODE: "jwt",
        JWT_SECRET: TEST_JWT_SECRET,
        JWT_ISSUER: TEST_ISSUER,
        JWT_AUDIENCE: TEST_AUDIENCE,
      },
    });

    const validToken = signAdr005Token({ sub: USER_A, role: "cliente" });
    const ok = await request(strictApp)
      .get("/customers/me")
      .set("Authorization", `Bearer ${validToken}`);
    expect(ok.status).toBe(200);

    const wrongIss = signAdr005Token({ sub: USER_A, role: "cliente" }, { issuer: "other-auth" });
    const resIss = await request(strictApp)
      .get("/customers/me")
      .set("Authorization", `Bearer ${wrongIss}`);
    expect(resIss.status).toBe(401);

    const wrongAud = signAdr005Token({ sub: USER_A, role: "cliente" }, { audience: "other-app" });
    const resAud = await request(strictApp)
      .get("/customers/me")
      .set("Authorization", `Bearer ${wrongAud}`);
    expect(resAud.status).toBe(401);
  });

  it("updates ONLY authenticated Client A's permitted contact fields without affecting Client B", async () => {
    const repo = new MutableInMemoryCustomerRepository();
    const app = createApp({
      customerRepository: repo,
      config: {
        AUTH_MODE: "jwt",
        JWT_SECRET: TEST_JWT_SECRET,
        JWT_ISSUER: TEST_ISSUER,
        JWT_AUDIENCE: TEST_AUDIENCE,
      },
    });

    const tokenA = signAdr005Token({ sub: USER_A, role: "cliente" });
    const res = await request(app)
      .patch(`/customers/me?usuario_id=${USER_B}&cliente_id=bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb`)
      .set("Authorization", `Bearer ${tokenA}`)
      .set("x-user-id", USER_B)
      .send({
        nombreContacto: "Laura Gómez Actualizada",
        telefono: "+57 311 999 0000",
      });

    expect(res.status).toBe(200);
    expect(res.body.data.usuarioId).toBe(USER_A);
    expect(res.body.data.nombreContacto).toBe("Laura Gómez Actualizada");
    expect(res.body.data.telefono).toBe("+57 311 999 0000");
    expect(res.body.data.nit).toBe("900123456-7");

    const clientB = await repo.findByUsuarioId(USER_B);
    expect(clientB?.nombreContacto).toBe("Carlos Mendoza");
  });

  it("rejects unauthorized, admin, forbidden fields, invalid JSON, and orphan profiles on PATCH /customers/me", async () => {
    const app = createApp({
      customerRepository: new MutableInMemoryCustomerRepository(),
      config: {
        AUTH_MODE: "jwt",
        JWT_SECRET: TEST_JWT_SECRET,
      },
    });

    const noAuth = await request(app).patch("/customers/me").send({ nombreContacto: "Test" });
    expect(noAuth.status).toBe(401);

    const adminToken = signAdr005Token({ sub: ADMIN_USER, role: "administrador" });
    const adminRes = await request(app)
      .patch("/customers/me")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ nombreContacto: "Admin" });
    expect(adminRes.status).toBe(403);

    const tokenA = signAdr005Token({ sub: USER_A, role: "cliente" });
    const restrictedField = await request(app)
      .patch("/customers/me")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ nit: "111111111-1", nombreContacto: "Laura" });
    expect(restrictedField.status).toBe(400);
    expect(restrictedField.body.error.code).toBe("VALIDATION_ERROR");

    const invalidJson = await request(app)
      .patch("/customers/me")
      .set("Authorization", `Bearer ${tokenA}`)
      .set("Content-Type", "application/json")
      .send("{bad-json");
    expect(invalidJson.status).toBe(400);
    expect(invalidJson.body.error.code).toBe("INVALID_BODY");

    const orphanToken = signAdr005Token({ sub: USER_WITHOUT_PROFILE, role: "cliente" });
    const orphanRes = await request(app)
      .patch("/customers/me")
      .set("Authorization", `Bearer ${orphanToken}`)
      .send({ nombreContacto: "Sin Perfil" });
    expect(orphanRes.status).toBe(404);
    expect(orphanRes.body.error.code).toBe("CUSTOMER_PROFILE_NOT_FOUND");
  });

  it("caches GET /ready results for 10s (miss -> hit -> expired re-probe -> cached failure)", async () => {
    let nowMs = 1_000_000;
    const probe = vi
      .fn<() => Promise<boolean>>()
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);

    const app = createApp({
      customerRepository: new MutableInMemoryCustomerRepository(),
      config: { AUTH_MODE: "jwt", JWT_SECRET: TEST_JWT_SECRET },
      checkReadiness: probe,
      readinessCacheTtlMs: 10_000,
      readinessNow: () => nowMs,
    });

    const first = await request(app).get("/ready");
    expect(first.status).toBe(200);
    expect(first.headers["x-readiness-cache"]).toBe("miss");
    expect(probe).toHaveBeenCalledTimes(1);

    nowMs += 5_000;
    const second = await request(app).get("/ready");
    expect(second.status).toBe(200);
    expect(second.headers["x-readiness-cache"]).toBe("hit");
    expect(probe).toHaveBeenCalledTimes(1);

    nowMs += 5_000;
    const third = await request(app).get("/ready");
    expect(third.status).toBe(503);
    expect(third.headers["x-readiness-cache"]).toBe("miss");
    expect(third.body.error.code).toBe("NOT_READY");
    expect(probe).toHaveBeenCalledTimes(2);

    nowMs += 5_000;
    const fourth = await request(app).get("/ready");
    expect(fourth.status).toBe(503);
    expect(fourth.headers["x-readiness-cache"]).toBe("hit");
    expect(probe).toHaveBeenCalledTimes(2);
  });

  it("serves standalone OpenAPI contract via /openapi.json and /openapi.yaml", async () => {
    const app = createApp({
      customerRepository: new MutableInMemoryCustomerRepository(),
      config: { AUTH_MODE: "jwt", JWT_SECRET: TEST_JWT_SECRET },
    });

    const jsonRes = await request(app).get("/openapi.json");
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body.openapi).toBe("3.0.3");
    expect(jsonRes.body.paths["/customers/me"]).toBeDefined();

    const yamlRes = await request(app).get("/openapi.yaml");
    expect(yamlRes.status).toBe(200);
    expect(yamlRes.headers["content-type"]).toContain("yaml");
    expect(yamlRes.text).toContain("openapi: 3.0.3");
    expect(yamlRes.text).toContain("/customers/me:");
  });
});
