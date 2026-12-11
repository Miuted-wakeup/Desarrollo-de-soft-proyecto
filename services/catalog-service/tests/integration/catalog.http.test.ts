import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import type {
  CatalogQueryFilters,
  Category,
  PaginatedProducts,
  Product,
} from "../../src/domain/entities/product";
import type { CatalogRepository } from "../../src/domain/repositories/catalog-repository";
import { createApp } from "../../src/infrastructure/http/app";

const TEST_JWT_SECRET = "test-jwt-secret-key-min-32-characters-long";
const TEST_GATEWAY_SECRET = "test-gateway-internal-secret-32-chars";
const TEST_ISSUER = "mapromet-auth";
const TEST_AUDIENCE = "mapromet-portal";

const USER_A = "11111111-1111-4111-8111-111111111111";
const ADMIN_USER = "99999999-9999-4999-8999-999999999999";

const CAT_ENVASES: Category = {
  id: "c1111111-1111-4111-8111-111111111111",
  nombre: "Envases",
  descripcion: "Envases industriales",
};

const CAT_TAPAS: Category = {
  id: "c2222222-2222-4222-8222-222222222222",
  nombre: "Tapas",
  descripcion: "Tapas roscadas y sellos",
};

const ACTIVE_PRODUCT_1_ID = "d1111111-1111-4111-8111-111111111101";
const ACTIVE_PRODUCT_2_ID = "d1111111-1111-4111-8111-111111111102";
const ACTIVE_PRODUCT_3_ID = "d1111111-1111-4111-8111-111111111103";
const INACTIVE_PRODUCT_ID = "d1111111-1111-4111-8111-111111111109";

const PRODUCTS: readonly Product[] = [
  {
    id: ACTIVE_PRODUCT_1_ID,
    categoriaId: CAT_ENVASES.id,
    sku: "MAP-ENV-500",
    nombre: "Botella PET Cristal 500 ml",
    descripcion: "Botella grado alimenticio rosca 28 mm",
    material: "PET",
    presentacion: "Caja x 100",
    precioReferencia: 85000,
    imagenUrl: "https://cdn.mapromet.local/500.png",
    activo: true,
    creadoEn: new Date("2026-11-20T10:00:00.000Z"),
    actualizadoEn: new Date("2026-11-25T10:00:00.000Z"),
    categoria: CAT_ENVASES,
  },
  {
    id: ACTIVE_PRODUCT_2_ID,
    categoriaId: CAT_ENVASES.id,
    sku: "MAP-ENV-GAL4",
    nombre: "Garrafa Industrial PEAD 4 Litros",
    descripcion: "Garrafa alta resistencia química",
    material: "PEAD",
    presentacion: "Paquete x 24",
    precioReferencia: 118000,
    imagenUrl: "https://cdn.mapromet.local/gal4.png",
    activo: true,
    creadoEn: new Date("2026-11-21T10:00:00.000Z"),
    actualizadoEn: new Date("2026-11-25T10:00:00.000Z"),
    categoria: CAT_ENVASES,
  },
  {
    id: ACTIVE_PRODUCT_3_ID,
    categoriaId: CAT_TAPAS.id,
    sku: "MAP-TAP-28S",
    nombre: "Tapa Rosca Seguridad 28 mm",
    descripcion: "Tapa con precinto de seguridad",
    material: "PP",
    presentacion: "Bolsa x 500",
    precioReferencia: 42000,
    imagenUrl: "https://cdn.mapromet.local/tapa28.png",
    activo: true,
    creadoEn: new Date("2026-11-22T10:00:00.000Z"),
    actualizadoEn: new Date("2026-11-25T10:00:00.000Z"),
    categoria: CAT_TAPAS,
  },
  {
    id: INACTIVE_PRODUCT_ID,
    categoriaId: CAT_ENVASES.id,
    sku: "MAP-ENV-OLD",
    nombre: "Bidón Descontinuado 20 Litros",
    descripcion: "No publicado",
    material: "PEAD",
    presentacion: "Unidad",
    precioReferencia: 35000,
    imagenUrl: null,
    activo: false,
    creadoEn: new Date("2026-11-19T10:00:00.000Z"),
    actualizadoEn: new Date("2026-11-25T10:00:00.000Z"),
    categoria: CAT_ENVASES,
  },
];

class InMemoryCatalogRepository implements CatalogRepository {
  constructor(
    private readonly products: readonly Product[] = PRODUCTS,
    private readonly categories: readonly Category[] = [CAT_ENVASES, CAT_TAPAS]
  ) {}

  async findPublishedProducts(filters: CatalogQueryFilters): Promise<PaginatedProducts> {
    let filtered = this.products.filter((p) => p.activo);

    if (filters.search) {
      const term = filters.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.nombre.toLowerCase().includes(term) ||
          (p.descripcion?.toLowerCase().includes(term) ?? false) ||
          p.sku.toLowerCase().includes(term)
      );
    }

    if (filters.categoriaId) {
      filtered = filtered.filter((p) => p.categoriaId === filters.categoriaId);
    }

    if (filters.categoria) {
      const catTerm = filters.categoria.toLowerCase();
      filtered = filtered.filter((p) => p.categoria.nombre.toLowerCase().includes(catTerm));
    }

    if (filters.material) {
      const mat = filters.material.toLowerCase();
      filtered = filtered.filter((p) => (p.material?.toLowerCase() ?? "") === mat);
    }

    if (filters.precioMin !== undefined) {
      filtered = filtered.filter(
        (p) => p.precioReferencia !== null && p.precioReferencia >= filters.precioMin!
      );
    }

    if (filters.precioMax !== undefined) {
      filtered = filtered.filter(
        (p) => p.precioReferencia !== null && p.precioReferencia <= filters.precioMax!
      );
    }

    const sorted = [...filtered].sort((a, b) => {
      let cmp: number;
      if (filters.sortBy === "nombre") {
        cmp = a.nombre.localeCompare(b.nombre);
      } else if (filters.sortBy === "precioReferencia") {
        cmp = (a.precioReferencia ?? 0) - (b.precioReferencia ?? 0);
      } else {
        cmp = a.creadoEn.getTime() - b.creadoEn.getTime();
      }
      return filters.sortOrder === "desc" ? -cmp : cmp;
    });

    const start = (filters.page - 1) * filters.limit;
    const items = sorted.slice(start, start + filters.limit);

    return {
      items,
      total: sorted.length,
    };
  }

  async findPublishedProductById(productId: string): Promise<Product | null> {
    return this.products.find((p) => p.id === productId && p.activo) ?? null;
  }

  async findAllCategories(): Promise<readonly Category[]> {
    return [...this.categories].sort((a, b) => a.nombre.localeCompare(b.nombre));
  }
}

function signToken(
  payload: Record<string, unknown>,
  options: { secret?: string; expiresIn?: string; issuer?: string; audience?: string } = {}
): string {
  return jwt.sign(payload, options.secret ?? TEST_JWT_SECRET, {
    algorithm: "HS256",
    issuer: options.issuer ?? TEST_ISSUER,
    audience: options.audience ?? TEST_AUDIENCE,
    expiresIn: (options.expiresIn ?? "15m") as jwt.SignOptions["expiresIn"],
  });
}

describe("Catalog Service HTTP API (T3T1-64, RF-03, JS-04, ADR-005)", () => {
  const app = createApp({
    catalogRepository: new InMemoryCatalogRepository(),
    config: {
      AUTH_MODE: "jwt",
      JWT_SECRET: TEST_JWT_SECRET,
      JWT_ISSUER: TEST_ISSUER,
      JWT_AUDIENCE: TEST_AUDIENCE,
    },
    checkReadiness: async () => true,
  });

  const clientToken = signToken({ sub: USER_A, role: "cliente" });

  it("exposes /health (200) and /ready (200 / 503)", async () => {
    const health = await request(app).get("/health");
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ status: "ok", service: "catalog-service" });

    const ready = await request(app).get("/ready");
    expect(ready.status).toBe(200);
    expect(ready.body).toEqual({ status: "ok", service: "catalog-service" });

    const downApp = createApp({
      catalogRepository: new InMemoryCatalogRepository(),
      config: { AUTH_MODE: "jwt", JWT_SECRET: TEST_JWT_SECRET },
      checkReadiness: async () => false,
    });
    const notReady = await request(downApp).get("/ready");
    expect(notReady.status).toBe(503);
    expect(notReady.body.error.code).toBe("NOT_READY");
  });

  it("enforces JWT authentication, issuer/audience, and RBAC", async () => {
    const noToken = await request(app).get("/catalog/products");
    expect(noToken.status).toBe(401);
    expect(noToken.body.error.code).toBe("UNAUTHORIZED");

    const badSecret = signToken(
      { sub: USER_A, role: "cliente" },
      { secret: "wrong-secret-min-32-chars-key-1234" }
    );
    const badRes = await request(app)
      .get("/catalog/products")
      .set("Authorization", `Bearer ${badSecret}`);
    expect(badRes.status).toBe(401);

    const expired = signToken({ sub: USER_A, role: "cliente" }, { expiresIn: "-10s" });
    const expRes = await request(app)
      .get("/catalog/products")
      .set("Authorization", `Bearer ${expired}`);
    expect(expRes.status).toBe(401);

    const wrongIss = signToken({ sub: USER_A, role: "cliente" }, { issuer: "other-issuer" });
    const issRes = await request(app)
      .get("/catalog/products")
      .set("Authorization", `Bearer ${wrongIss}`);
    expect(issRes.status).toBe(401);

    const wrongAud = signToken({ sub: USER_A, role: "cliente" }, { audience: "other-audience" });
    const audRes = await request(app)
      .get("/catalog/products")
      .set("Authorization", `Bearer ${wrongAud}`);
    expect(audRes.status).toBe(401);

    const adminToken = signToken({ sub: ADMIN_USER, role: "administrador" });
    const adminRes = await request(app)
      .get("/catalog/products")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(403);
    expect(adminRes.body.error.code).toBe("FORBIDDEN");
  });

  it("supports gateway-headers mode only with valid internal secret", async () => {
    const gwApp = createApp({
      catalogRepository: new InMemoryCatalogRepository(),
      config: {
        AUTH_MODE: "gateway-headers",
        GATEWAY_INTERNAL_SECRET: TEST_GATEWAY_SECRET,
      },
    });

    const forged = await request(gwApp)
      .get("/catalog/products")
      .set("x-user-id", USER_A)
      .set("x-user-role", "cliente")
      .set("x-gateway-secret", "invalid");
    expect(forged.status).toBe(401);

    const trusted = await request(gwApp)
      .get("/catalog/products")
      .set("x-user-id", USER_A)
      .set("x-user-role", "cliente")
      .set("x-gateway-secret", TEST_GATEWAY_SECRET);
    expect(trusted.status).toBe(200);
    expect(trusted.body.data).toHaveLength(3);
  });

  it("returns ONLY published products and excludes inactive ones", async () => {
    const res = await request(app)
      .get("/catalog/products")
      .set("Authorization", `Bearer ${clientToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.meta).toEqual({ page: 1, limit: 20, total: 3, totalPages: 1 });
    expect(res.body.data.map((p: { id: string }) => p.id)).not.toContain(INACTIVE_PRODUCT_ID);
  });

  it("filters by search, categoriaId, categoria, material, precioMin/precioMax, and paginates/sorts", async () => {
    const bySearch = await request(app)
      .get("/catalog/products?search=PET")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(bySearch.status).toBe(200);
    expect(bySearch.body.data).toHaveLength(1);
    expect(bySearch.body.data[0].sku).toBe("MAP-ENV-500");

    const byCatId = await request(app)
      .get(`/catalog/products?categoriaId=${CAT_TAPAS.id}`)
      .set("Authorization", `Bearer ${clientToken}`);
    expect(byCatId.status).toBe(200);
    expect(byCatId.body.data).toHaveLength(1);
    expect(byCatId.body.data[0].sku).toBe("MAP-TAP-28S");

    const byCatName = await request(app)
      .get("/catalog/products?categoria=envases&sortBy=precioReferencia&sortOrder=desc")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(byCatName.status).toBe(200);
    expect(byCatName.body.data.map((p: { sku: string }) => p.sku)).toEqual([
      "MAP-ENV-GAL4",
      "MAP-ENV-500",
    ]);

    const byMaterialAndPrice = await request(app)
      .get("/catalog/products?material=pead&precioMin=100000&precioMax=150000")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(byMaterialAndPrice.status).toBe(200);
    expect(byMaterialAndPrice.body.data).toHaveLength(1);
    expect(byMaterialAndPrice.body.data[0].sku).toBe("MAP-ENV-GAL4");

    const page2 = await request(app)
      .get("/catalog/products?sortBy=nombre&sortOrder=asc&page=2&limit=2")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(page2.status).toBe(200);
    expect(page2.body.data).toHaveLength(1);
    expect(page2.body.meta).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it("handles empty list cleanly both when filters do not match and when catalog is empty", async () => {
    const noMatch = await request(app)
      .get("/catalog/products?search=inexistente-xyz")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(noMatch.status).toBe(200);
    expect(noMatch.body).toEqual({
      data: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
    });

    const emptyApp = createApp({
      catalogRepository: new InMemoryCatalogRepository([], []),
      config: { AUTH_MODE: "jwt", JWT_SECRET: TEST_JWT_SECRET },
    });
    const emptyRes = await request(emptyApp)
      .get("/catalog/products")
      .set("Authorization", `Bearer ${signToken({ sub: USER_A, role: "cliente" })}`);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body).toEqual({
      data: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
    });
  });

  it("rejects invalid or unknown query parameters with 400 VALIDATION_ERROR", async () => {
    const invalidQueries = [
      "/catalog/products?page=0",
      "/catalog/products?page=abc",
      "/catalog/products?page=1.5",
      "/catalog/products?limit=0",
      "/catalog/products?limit=101",
      "/catalog/products?categoriaId=not-a-uuid",
      "/catalog/products?precioMin=-10",
      "/catalog/products?precioMin=50000&precioMax=10000",
      "/catalog/products?sortBy=otro",
      "/catalog/products?sortOrder=up",
      "/catalog/products?activo=false",
      "/catalog/products?page=1&page=2",
    ];

    for (const url of invalidQueries) {
      const res = await request(app).get(url).set("Authorization", `Bearer ${clientToken}`);
      expect(res.status, `Expected 400 for ${url}`).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("supports GET /catalog/products/:id and GET /catalog/categories", async () => {
    const okDetail = await request(app)
      .get(`/catalog/products/${ACTIVE_PRODUCT_1_ID}`)
      .set("Authorization", `Bearer ${clientToken}`);
    expect(okDetail.status).toBe(200);
    expect(okDetail.body.data.sku).toBe("MAP-ENV-500");

    const inactiveDetail = await request(app)
      .get(`/catalog/products/${INACTIVE_PRODUCT_ID}`)
      .set("Authorization", `Bearer ${clientToken}`);
    expect(inactiveDetail.status).toBe(404);
    expect(inactiveDetail.body.error.code).toBe("PRODUCT_NOT_FOUND");

    const missingDetail = await request(app)
      .get("/catalog/products/d9999999-9999-4999-8999-999999999999")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(missingDetail.status).toBe(404);

    const invalidUuid = await request(app)
      .get("/catalog/products/not-a-uuid")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(invalidUuid.status).toBe(400);
    expect(invalidUuid.body.error.code).toBe("VALIDATION_ERROR");

    const categoriesRes = await request(app)
      .get("/catalog/categories")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(categoriesRes.status).toBe(200);
    expect(categoriesRes.body.data.map((c: { nombre: string }) => c.nombre)).toEqual([
      "Envases",
      "Tapas",
    ]);
  });

  it("caches GET /ready results for 10s (miss -> hit -> expired re-probe -> cached failure)", async () => {
    let nowMs = 2_000_000;
    const probe = vi
      .fn<() => Promise<boolean>>()
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);

    const cachedApp = createApp({
      catalogRepository: new InMemoryCatalogRepository(),
      config: { AUTH_MODE: "jwt", JWT_SECRET: TEST_JWT_SECRET },
      checkReadiness: probe,
      readinessCacheTtlMs: 10_000,
      readinessNow: () => nowMs,
    });

    const first = await request(cachedApp).get("/ready");
    expect(first.status).toBe(200);
    expect(first.headers["x-readiness-cache"]).toBe("miss");
    expect(probe).toHaveBeenCalledTimes(1);

    nowMs += 5_000;
    const second = await request(cachedApp).get("/ready");
    expect(second.status).toBe(200);
    expect(second.headers["x-readiness-cache"]).toBe("hit");
    expect(probe).toHaveBeenCalledTimes(1);

    nowMs += 5_000;
    const third = await request(cachedApp).get("/ready");
    expect(third.status).toBe(503);
    expect(third.headers["x-readiness-cache"]).toBe("miss");
    expect(third.body.error.code).toBe("NOT_READY");
    expect(probe).toHaveBeenCalledTimes(2);

    nowMs += 5_000;
    const fourth = await request(cachedApp).get("/ready");
    expect(fourth.status).toBe(503);
    expect(fourth.headers["x-readiness-cache"]).toBe("hit");
    expect(probe).toHaveBeenCalledTimes(2);
  });

  it("serves standalone OpenAPI contract via /openapi.json and /openapi.yaml", async () => {
    const jsonRes = await request(app).get("/openapi.json");
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body.openapi).toBe("3.0.3");
    expect(jsonRes.body.paths["/catalog/products"]).toBeDefined();

    const yamlRes = await request(app).get("/openapi.yaml");
    expect(yamlRes.status).toBe(200);
    expect(yamlRes.headers["content-type"]).toContain("yaml");
    expect(yamlRes.text).toContain("openapi: 3.0.3");
    expect(yamlRes.text).toContain("/catalog/products:");
  });
});
