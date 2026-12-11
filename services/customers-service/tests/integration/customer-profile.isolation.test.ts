import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import type { Customer } from "../../src/domain/entities/customer";
import type { CustomerRepository } from "../../src/domain/repositories/customer-repository";
import { createApp } from "../../src/infrastructure/http/app";

const TEST_JWT_SECRET = "test-jwt-secret-key-min-32-characters-long";
const TEST_GATEWAY_SECRET = "test-gateway-internal-secret-32-chars";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const USER_WITHOUT_PROFILE = "33333333-3333-4333-8333-333333333333";
const ADMIN_USER = "99999999-9999-4999-8999-999999999999";

const CUSTOMERS: readonly Customer[] = [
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
    direcciones: [
      {
        id: "a1111111-1111-4111-8111-111111111111",
        direccion: "Calle 15 # 32-45",
        ciudad: "Yumbo",
        departamento: "Valle del Cauca",
        pais: "Colombia",
        esPrincipal: true,
      },
    ],
  },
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
];

class InMemoryCustomerRepository implements CustomerRepository {
  async findByUsuarioId(usuarioId: string): Promise<Customer | null> {
    return CUSTOMERS.find((c) => c.usuarioId === usuarioId) ?? null;
  }
}

function signToken(
  payload: Record<string, unknown>,
  secret = TEST_JWT_SECRET,
  expiresIn = "1h"
): string {
  return jwt.sign(payload, secret, {
    algorithm: "HS256",
    expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
  });
}

describe("GET /customers/me — Security & Isolation (T3T1-61, RF-02, JS-02, RNF-07)", () => {
  const jwtApp = createApp({
    customerRepository: new InMemoryCustomerRepository(),
    config: {
      AUTH_MODE: "jwt",
      JWT_SECRET: TEST_JWT_SECRET,
      GATEWAY_INTERNAL_SECRET: undefined,
    },
  });

  it("returns 200 and health status without auth", async () => {
    const res = await request(jwtApp).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", service: "customers-service" });
  });

  it("returns 401 when Authorization header is missing", async () => {
    const res = await request(jwtApp).get("/customers/me");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("returns 401 when JWT is signed with wrong secret", async () => {
    const badToken = signToken(
      { sub: USER_A, role: "cliente" },
      "wrong-secret-key-min-32-chars-1234"
    );
    const res = await request(jwtApp)
      .get("/customers/me")
      .set("Authorization", `Bearer ${badToken}`);

    expect(res.status).toBe(401);
  });

  it("returns 401 when JWT is expired", async () => {
    const expiredToken = signToken({ sub: USER_A, role: "cliente" }, TEST_JWT_SECRET, "-10s");
    const res = await request(jwtApp)
      .get("/customers/me")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
  });

  it("returns 403 when an administrator calls the customer-only profile endpoint (RBAC / ADR-004)", async () => {
    const adminToken = signToken({ sub: ADMIN_USER, role: "administrador" });
    const res = await request(jwtApp)
      .get("/customers/me")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("returns ONLY Client A's profile and exposes no hashes or tokens", async () => {
    const tokenA = signToken({ sub: USER_A, role: "cliente" });
    const res = await request(jwtApp).get("/customers/me").set("Authorization", `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.data.usuarioId).toBe(USER_A);
    expect(res.body.data.nit).toBe("900123456-7");
    expect(res.body.data.direcciones).toHaveLength(1);

    const serialized = JSON.stringify(res.body).toLowerCase();
    expect(serialized).not.toContain("password");
    expect(serialized).not.toContain("hash");
    expect(serialized).not.toContain("token");
    expect(serialized).not.toContain("800987654-3");
  });

  it("returns ONLY Client B's profile when authenticated as Client B", async () => {
    const tokenB = signToken({ sub: USER_B, role: "cliente" });
    const res = await request(jwtApp).get("/customers/me").set("Authorization", `Bearer ${tokenB}`);

    expect(res.status).toBe(200);
    expect(res.body.data.usuarioId).toBe(USER_B);
    expect(res.body.data.nit).toBe("800987654-3");
  });

  it("ignores spoofed query params and x-user-id headers in JWT mode (RNF-07)", async () => {
    const tokenA = signToken({ sub: USER_A, role: "cliente" });
    const res = await request(jwtApp)
      .get(`/customers/me?cliente_id=${CUSTOMERS[1].id}&usuario_id=${USER_B}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .set("x-user-id", USER_B)
      .set("x-customer-id", CUSTOMERS[1].id);

    expect(res.status).toBe(200);
    expect(res.body.data.usuarioId).toBe(USER_A);
    expect(res.body.data.id).toBe(CUSTOMERS[0].id);
  });

  it("returns 404 when authenticated client has no linked profile without leaking other profiles", async () => {
    const orphanToken = signToken({ sub: USER_WITHOUT_PROFILE, role: "cliente" });
    const res = await request(jwtApp)
      .get("/customers/me")
      .set("Authorization", `Bearer ${orphanToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("CUSTOMER_PROFILE_NOT_FOUND");
    expect(JSON.stringify(res.body)).not.toContain("900123456-7");
  });

  it("supports gateway-headers mode ONLY when X-Gateway-Secret matches", async () => {
    const gwApp = createApp({
      customerRepository: new InMemoryCustomerRepository(),
      config: {
        AUTH_MODE: "gateway-headers",
        JWT_SECRET: undefined,
        GATEWAY_INTERNAL_SECRET: TEST_GATEWAY_SECRET,
      },
    });

    const forged = await request(gwApp)
      .get("/customers/me")
      .set("x-user-id", USER_A)
      .set("x-user-role", "cliente")
      .set("x-gateway-secret", "forged-secret");
    expect(forged.status).toBe(401);

    const trusted = await request(gwApp)
      .get("/customers/me")
      .set("x-user-id", USER_A)
      .set("x-user-role", "cliente")
      .set("x-gateway-secret", TEST_GATEWAY_SECRET);
    expect(trusted.status).toBe(200);
    expect(trusted.body.data.usuarioId).toBe(USER_A);
  });
});
