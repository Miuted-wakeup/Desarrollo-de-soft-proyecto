import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";
import { createApp } from "../../src/app";
import {
  AUDIENCE,
  CLIENTE_A,
  CLIENTE_B,
  ISSUER,
  PEDIDO_A1,
  PEDIDO_B1,
  SECRET,
  USER_A,
  USER_B,
  seededRepo,
  token,
} from "../helpers";

const CUSTOMERS_URL = "http://customers.test";

const customersFetch = vi.fn<typeof fetch>();

const app = createApp({
  repo: seededRepo(),
  auth: {
    jwtSecret: SECRET,
    issuer: ISSUER,
    audience: AUDIENCE,
    customersUrl: CUSTOMERS_URL,
    fetchImpl: customersFetch,
  },
});

const bearer = (userId: string, role = "cliente") =>
  `Bearer ${token({ sub: userId, role })}`;

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  customersFetch.mockReset();

  customersFetch.mockImplementation(async (_input, init) => {
    const headers = new Headers(init?.headers);
    const authorization = headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Token ausente" }, 401);
    }

    const decoded = jwt.decode(authorization.slice(7));

    if (!decoded || typeof decoded === "string" || !decoded.sub) {
      return jsonResponse({ error: "Identidad inválida" }, 401);
    }

    const profile =
      decoded.sub === USER_A
        ? { id: CLIENTE_A, usuarioId: USER_A }
        : decoded.sub === USER_B
          ? { id: CLIENTE_B, usuarioId: USER_B }
          : null;

    if (!profile) {
      return jsonResponse({ error: "Perfil no encontrado" }, 404);
    }

    return jsonResponse({ data: profile });
  });
});

describe("autenticación", () => {
  it("401 sin token", async () => {
    const res = await request(app).get("/orders/me");

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("NO_AUTORIZADO");
    expect(customersFetch).not.toHaveBeenCalled();
  });

  it("401 con token firmado con otro secreto", async () => {
    const bad = token(
      { sub: USER_A, role: "cliente" },
      "otro-secreto-completamente-distinto",
    );

    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", `Bearer ${bad}`);

    expect(res.status).toBe(401);
    expect(customersFetch).not.toHaveBeenCalled();
  });

  it("401 si el token no contiene una identidad válida", async () => {
    const invalid = token({ role: "cliente" });

    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", `Bearer ${invalid}`);

    expect(res.status).toBe(401);
    expect(customersFetch).not.toHaveBeenCalled();
  });

  it("403 si el usuario autenticado es administrador", async () => {
    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_A, "administrador"));

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("PROHIBIDO");
    expect(customersFetch).not.toHaveBeenCalled();
  });

  it("consulta el perfil en Customers usando el mismo token", async () => {
    const authorization = bearer(USER_A);

    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", authorization);

    expect(res.status).toBe(200);
    expect(customersFetch).toHaveBeenCalledTimes(1);

    const [url, options] = customersFetch.mock.calls[0];

    expect(url).toBe(`${CUSTOMERS_URL}/customers/me`);
    expect(options?.method).toBe("GET");
    expect(new Headers(options?.headers).get("Authorization")).toBe(
      authorization,
    );
  });

  it("403 si Customers no encuentra el perfil del cliente", async () => {
    customersFetch.mockResolvedValueOnce(
      jsonResponse({ error: "Perfil no encontrado" }, 404),
    );

    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("PERFIL_CLIENTE_NO_ENCONTRADO");
  });

  it("503 si Customers no está disponible", async () => {
    customersFetch.mockResolvedValueOnce(
      jsonResponse({ error: "Servicio no disponible" }, 503),
    );

    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe("CUSTOMERS_NO_DISPONIBLE");
  });

  it("502 si Customers devuelve un perfil con estructura inválida", async () => {
    customersFetch.mockResolvedValueOnce(
      jsonResponse({ data: { id: CLIENTE_A } }),
    );

    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe("RESPUESTA_CUSTOMERS_INVALIDA");
  });

  it("502 si el perfil devuelto pertenece a otro usuario", async () => {
    customersFetch.mockResolvedValueOnce(
      jsonResponse({
        data: {
          id: CLIENTE_B,
          usuarioId: USER_B,
        },
      }),
    );

    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe("RESPUESTA_CUSTOMERS_INVALIDA");
  });
});

describe("GET /orders/me", () => {
  it("lista solo los pedidos del cliente autenticado", async () => {
    const res = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].id).toBe(PEDIDO_A1);
  });

  it("mantiene aislados los pedidos de dos clientes diferentes", async () => {
    const resA = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_A));

    const resB = await request(app)
      .get("/orders/me")
      .set("Authorization", bearer(USER_B));

    expect(resA.body.data.map((o: { id: string }) => o.id)).toEqual([
      PEDIDO_A1,
    ]);
    expect(resB.body.data.map((o: { id: string }) => o.id)).toEqual([
      PEDIDO_B1,
    ]);
  });

  it("ignora un cliente_id enviado por query", async () => {
    const res = await request(app)
      .get(`/orders/me?cliente_id=${CLIENTE_B}`)
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(200);
    expect(res.body.data.map((o: { id: string }) => o.id)).toEqual([PEDIDO_A1]);
  });

  it("400 con paginación inválida", async () => {
    const res = await request(app)
      .get("/orders/me?limit=0")
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(400);
  });
});

describe("GET /orders/me/:orderId/status", () => {
  it("200 para un pedido propio", async () => {
    const res = await request(app)
      .get(`/orders/me/${PEDIDO_A1}/status`)
      .set("Authorization", bearer(USER_A));

    expect(res.status).toBe(200);
    expect(res.body.estado).toBe("en_produccion");
  });

  it("pedido ajeno, inexistente e id inválido dan exactamente la misma respuesta 404", async () => {
    const ajeno = await request(app)
      .get(`/orders/me/${PEDIDO_B1}/status`)
      .set("Authorization", bearer(USER_A));

    const inexistente = await request(app)
      .get("/orders/me/dddddddd-dddd-4ddd-8ddd-dddddddddddd/status")
      .set("Authorization", bearer(USER_A));

    const invalido = await request(app)
      .get("/orders/me/abc/status")
      .set("Authorization", bearer(USER_A));

    expect(ajeno.status).toBe(404);
    expect(ajeno.body).toEqual(inexistente.body);
    expect(ajeno.body).toEqual(invalido.body);
  });
});

describe("infra", () => {
  it("/health responde sin token", async () => {
    expect((await request(app).get("/health")).status).toBe(200);
  });
});
