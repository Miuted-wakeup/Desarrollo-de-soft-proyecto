import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { verifyAccess } from "@mapromet/platform";
import { AuthService, hashToken } from "../services/auth-service/src/auth";
import { createAuthApp } from "../services/auth-service/src/app";
import { MemoryRepository, config, password } from "./helpers";

describe("RF-01 / T3T1-59 y T3T1-60", () => {
  let repo: MemoryRepository,
    service: AuthService,
    app: ReturnType<typeof createAuthApp>;
  let now: Date;
  beforeEach(async () => {
    repo = new MemoryRepository();
    const user = await repo.addUser();
    now = new Date();
    service = new AuthService(repo, config, user.passwordHash, () => now);
    app = createAuthApp(service, repo);
  });
  it("autentica, firma identidad y nunca expone hashes", async () => {
    const response = await request(app)
      .post("/auth/login")
      .send({ email: " CLIENTE.A@example.test ", password })
      .expect(200);
    const claims = verifyAccess("Bearer " + response.body.accessToken, config);
    expect(claims.sub).toBe([...repo.users.keys()][0]);
    expect(claims.role).toBe("cliente");
    expect(response.body.user).not.toHaveProperty("passwordHash");
    expect(repo.sessions.has(hashToken(response.body.refreshToken))).toBe(true);
    expect(JSON.stringify([...repo.sessions.values()])).not.toContain(
      response.body.refreshToken,
    );
    expect(response.headers["cache-control"]).toBe("no-store");
  });
  it.each(["inactiva", "bloqueada"] as const)(
    "rechaza cuenta %s sin crear sesión",
    async (estado) => {
      [...repo.users.values()][0].estado = estado;
      await request(app)
        .post("/auth/login")
        .send({ email: "cliente.a@example.test", password })
        .expect(401);
      expect(repo.sessions.size).toBe(0);
    },
  );
  it("no revela existencia de cuentas y bloquea temporalmente cinco fallos", async () => {
    const missing = await request(app)
      .post("/auth/login")
      .send({ email: "missing@example.test", password })
      .expect(401);
    for (let i = 0; i < 5; i++) {
      const invalid = await request(app)
        .post("/auth/login")
        .send({ email: "cliente.a@example.test", password: "incorrect" })
        .expect(401);
      expect(invalid.body).toEqual(missing.body);
    }
    await request(app)
      .post("/auth/login")
      .send({ email: "cliente.a@example.test", password })
      .expect(401);
    now = new Date(+now + 900001);
    await request(app)
      .post("/auth/login")
      .send({ email: "cliente.a@example.test", password })
      .expect(200);
  });
  it("rota el refresh una sola vez y revoca al cerrar sesión", async () => {
    const first = await service.login("cliente.a@example.test", password);
    const results = await Promise.allSettled([
      service.refresh(first.refreshToken),
      service.refresh(first.refreshToken),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const next = results.find((r) => r.status === "fulfilled")!;
    if (next.status !== "fulfilled") throw Error();
    await request(app)
      .post("/auth/logout")
      .send({ refreshToken: next.value.refreshToken })
      .expect(204);
    await request(app)
      .post("/auth/logout")
      .send({ refreshToken: next.value.refreshToken })
      .expect(204);
    await request(app)
      .post("/auth/refresh")
      .send({ refreshToken: next.value.refreshToken })
      .expect(401);
    expect(verifyAccess("Bearer " + first.accessToken, config).role).toBe(
      "cliente",
    );
  });
  it("rechaza refresh expirado, inventado o de cuenta deshabilitada", async () => {
    const first = await service.login("cliente.a@example.test", password);
    await expect(service.refresh("x".repeat(43))).rejects.toMatchObject({
      status: 401,
    });
    [...repo.users.values()][0].estado = "inactiva";
    await expect(service.refresh(first.refreshToken)).rejects.toMatchObject({
      status: 401,
    });
    [...repo.users.values()][0].estado = "activa";
    now = new Date(+now + 8 * 86400000);
    await expect(service.refresh(first.refreshToken)).rejects.toMatchObject({
      status: 401,
    });
  });
  it("valida esquema, límite bcrypt, JSON y tamaño del cuerpo", async () => {
    for (const body of [
      { email: "bad", password },
      { email: "cliente.a@example.test", password, role: "administrador" },
      { email: "cliente.a@example.test", password: "á".repeat(37) },
    ])
      await request(app).post("/auth/login").send(body).expect(400);
    await request(app)
      .post("/auth/login")
      .set("Content-Type", "application/json")
      .send("{")
      .expect(400);
    await request(app)
      .post("/auth/login")
      .send({ padding: "x".repeat(17000) })
      .expect(413);
  });
  it("reporta salud y falla readiness cuando la base no responde", async () => {
    await request(app)
      .get("/health")
      .expect(200, { status: "ok", service: "auth-service" });
    repo.ready = async () => {
      throw new Error("database password must not leak");
    };
    const result = await request(app).get("/ready").expect(503);
    expect(JSON.stringify(result.body)).not.toContain("password");
  });
  it("limita intentos HTTP", async () => {
    for (let i = 0; i < 60; i++)
      await request(app).post("/auth/login").send({}).expect(400);
    await request(app).post("/auth/login").send({}).expect(429);
  });
});
