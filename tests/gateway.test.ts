import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createServer, type Server } from "node:http";
import { randomUUID } from "node:crypto";
import request from "supertest";
import jwt from "jsonwebtoken";
import { accessToken } from "@mapromet/platform";
import { createGatewayApp, type GatewayConfig } from "../gateway/src/app";
import { config } from "./helpers";

describe("ADR-004 / T3T1-62 / T3T1-111", () => {
  let server: Server, settings: GatewayConfig, seen: Record<string, unknown>;
  const user = { id: randomUUID(), rol: "cliente" };
  beforeEach(async () => {
    seen = {};
    server = createServer((req, res) => {
      seen = { url: req.url, headers: req.headers, method: req.method };
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        seen.body = body;
        if (req.url?.includes("slow")) return;
        if (req.url?.includes("redirect")) {
          res.writeHead(302, { location: "http://localhost:1" });
          res.end();
          return;
        }
        res.setHeader("content-type", "application/json");
        res.end(
          JSON.stringify({
            data: req.url?.startsWith("/catalog") ? [] : { usuarioId: user.id },
          }),
        );
      });
    });
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    const address = server.address();
    if (!address || typeof address === "string") throw Error();
    const url = "http://127.0.0.1:" + address.port;
    settings = {
      ...config,
      AUTH_URL: url,
      CUSTOMERS_URL: url,
      CATALOG_URL: url,
      UPSTREAM_TIMEOUT_MS: 100,
    };
  });
  afterEach(async () => {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });
  it("enruta login público sin confiar en cabeceras del cliente", async () => {
    await request(createGatewayApp(settings))
      .post("/auth/login")
      .set("x-user-id", "forged")
      .send({ email: "cliente.a@example.test", password: "test" })
      .expect(200);
    expect(seen.url).toBe("/auth/login");
    expect(seen.body).toContain("cliente.a");
    expect(seen.headers).not.toHaveProperty("x-user-id");
  });
  it("exige JWT y rechaza firmas, issuer, audiencia o expiración inválidos", async () => {
    const app = createGatewayApp(settings);
    for (const token of [
      undefined,
      "bad",
      jwt.sign({ sub: user.id, role: "cliente" }, "wrong-secret"),
      jwt.sign({ sub: user.id, role: "cliente" }, config.JWT_SECRET, {
        expiresIn: -1,
      }),
      jwt.sign({ sub: user.id, role: "cliente" }, config.JWT_SECRET, {
        issuer: "other",
        audience: config.JWT_AUDIENCE,
        expiresIn: 60,
      }),
      jwt.sign({ sub: user.id, role: "cliente" }, config.JWT_SECRET, {
        issuer: config.JWT_ISSUER,
        audience: "other",
        expiresIn: 60,
      }),
    ]) {
      const req = request(app).get("/customers/me");
      if (token) req.set("Authorization", "Bearer " + token);
      await req.expect(401);
    }
    expect(seen).toEqual({});
  });
  it("filtra rol antes de contactar Customers", async () => {
    await request(createGatewayApp(settings))
      .get("/customers/me")
      .set(
        "Authorization",
        "Bearer " + accessToken({ ...user, rol: "administrador" }, config),
      )
      .expect(403);
    expect(seen).toEqual({});
  });
  it("conserva JWT y elimina identidad falsa, secreto interno, cookies y forwarding", async () => {
    const token = accessToken(user, config);
    await request(createGatewayApp(settings))
      .get("/customers/me")
      .set("Authorization", "Bearer " + token)
      .set("x-user-id", randomUUID())
      .set("x-user-role", "administrador")
      .set("x-gateway-secret", "forged")
      .set("Cookie", "session=forged")
      .expect(200);
    expect(seen.headers).toHaveProperty("authorization", "Bearer " + token);
    for (const key of [
      "x-user-id",
      "x-user-role",
      "x-gateway-secret",
      "cookie",
      "x-forwarded-for",
    ])
      expect(seen.headers).not.toHaveProperty(key);
  });
  it("enruta catálogo conservando consulta y lista vacía", async () => {
    await request(createGatewayApp(settings))
      .get("/catalog/products?page=2&search=envase")
      .set("Authorization", "Bearer " + accessToken(user, config))
      .expect(200, { data: [] });
    expect(seen.url).toBe("/catalog/products?page=2&search=envase");
  });
  it("no expone rutas internas ni sigue redirects", async () => {
    const app = createGatewayApp(settings);
    await request(app).get("/auth/ready").expect(404);
    await request(app)
      .get("/catalog/products?redirect=1")
      .set("Authorization", "Bearer " + accessToken(user, config))
      .expect(502);
  });
  it("devuelve 504 al agotar tiempo y 502 si no hay servicio", async () => {
    await request(createGatewayApp(settings))
      .get("/catalog/products?slow=1")
      .set("Authorization", "Bearer " + accessToken(user, config))
      .expect(504);
    await request(
      createGatewayApp({ ...settings, CATALOG_URL: "http://127.0.0.1:1" }),
    )
      .get("/catalog/products")
      .set("Authorization", "Bearer " + accessToken(user, config))
      .expect(502);
  });
});
