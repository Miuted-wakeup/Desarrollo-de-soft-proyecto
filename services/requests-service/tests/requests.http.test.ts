import { describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";
import type { CustomerRequest, RequestRepository } from "../src/domain/request";
import { createApp } from "../src/infrastructure/http/app";

const SECRET = "test-secret-min-16-chars";
const ANA = "11111111-1111-4111-8111-111111111111";
const LUIS = "22222222-2222-4222-8222-222222222222";

function memoryRepository(): RequestRepository {
  const rows: Array<CustomerRequest & { usuarioId: string }> = [];
  return {
    async create(usuarioId, data) {
      const row = {
        ...data,
        usuarioId,
        id: "33333333-3333-4333-8333-333333333333",
        pedidoId: data.pedidoId ?? null,
        estado: "recibida" as const,
        creadaEn: new Date(),
        actualizadaEn: new Date(),
      };
      rows.push(row);
      return row;
    },
    async list(usuarioId) {
      return rows.filter((r) => r.usuarioId === usuarioId);
    },
    async findById(usuarioId, id) {
      const row = rows.find((r) => r.id === id && r.usuarioId === usuarioId);
      return row ? { ...row, respuestas: [] } : null;
    },
  };
}

const app = createApp({
  requestRepository: memoryRepository(),
  config: { AUTH_MODE: "jwt", JWT_SECRET: SECRET },
});
const auth = (sub: string, role = "cliente") => ({
  Authorization: `Bearer ${jwt.sign({ sub, role }, SECRET)}`,
});
const valid = { tipo: "soporte", asunto: "Duda", descripcion: "Necesito ayuda" };

describe("requests-service HTTP", () => {
  it("registra y consulta una solicitud propia", async () => {
    const created = await request(app).post("/requests").set(auth(ANA)).send(valid);
    expect(created.status).toBe(201);
    expect(created.body.data.estado).toBe("recibida");
    const list = await request(app).get("/requests").set(auth(ANA));
    expect(list.body.data).toHaveLength(1);
  });

  it("no deja ver solicitudes de otro cliente", async () => {
    const list = await request(app).get("/requests").set(auth(LUIS));
    expect(list.body.data).toHaveLength(0);
    const detail = await request(app)
      .get("/requests/33333333-3333-4333-8333-333333333333")
      .set(auth(LUIS));
    expect(detail.status).toBe(404);
  });

  it("rechaza datos inválidos, falta de token y rol no permitido", async () => {
    const bad = await request(app)
      .post("/requests")
      .set(auth(ANA))
      .send({ ...valid, tipo: "x" });
    expect(bad.status).toBe(400);
    expect((await request(app).get("/requests")).status).toBe(401);
    const admin = await request(app).get("/requests").set(auth(ANA, "administrador"));
    expect(admin.status).toBe(403);
  });
});
