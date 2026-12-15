import { describe, expect, it, vi } from "vitest";
import { GetProductByIdUseCase } from "../../src/application/use-cases/get-product-by-id.use-case";
import { GetProductCatalogUseCase } from "../../src/application/use-cases/get-product-catalog.use-case";
import type { CatalogQueryFilters, Product } from "../../src/domain/entities/product";
import { ProductNotFoundError } from "../../src/domain/errors/domain-errors";
import type { CatalogRepository } from "../../src/domain/repositories/catalog-repository";

const CAT_ENVASES_ID = "c1111111-1111-4111-8111-111111111111";

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "d1111111-1111-4111-8111-111111111101",
    categoriaId: CAT_ENVASES_ID,
    sku: "MAP-ENV-500",
    nombre: "Botella PET Cristal 500 ml",
    descripcion: "Botella cilíndrica grado alimenticio.",
    material: "PET",
    presentacion: "Caja x 100 unidades",
    precioReferencia: 85000,
    imagenUrl: "https://cdn.mapromet.local/products/map-env-500.png",
    activo: true,
    creadoEn: new Date("2026-11-20T10:00:00.000Z"),
    actualizadoEn: new Date("2026-11-25T10:00:00.000Z"),
    categoria: {
      id: CAT_ENVASES_ID,
      nombre: "Envases",
      descripcion: "Envases industriales",
    },
    ...overrides,
  };
}

const DEFAULT_FILTERS: CatalogQueryFilters = {
  sortBy: "nombre",
  sortOrder: "asc",
  page: 1,
  limit: 20,
};

describe("GetProductCatalogUseCase (QRY-CAT-01 / T3T1-64 / T3T1-110)", () => {
  it("returns paginated DTOs and calculates totalPages", async () => {
    const repo: CatalogRepository = {
      findPublishedProducts: vi.fn().mockResolvedValue({
        items: [makeProduct()],
        total: 25,
      }),
      findPublishedProductById: vi.fn(),
      findAllCategories: vi.fn(),
    };

    const useCase = new GetProductCatalogUseCase(repo);
    const result = await useCase.execute({ ...DEFAULT_FILTERS, page: 2, limit: 10 });

    expect(repo.findPublishedProducts).toHaveBeenCalledWith({
      ...DEFAULT_FILTERS,
      page: 2,
      limit: 10,
    });
    expect(result.data).toHaveLength(1);
    expect(result.data[0].creadoEn).toBe("2026-11-20T10:00:00.000Z");
    expect(result.meta).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it("returns an empty list with totalPages=0 when no products match", async () => {
    const repo: CatalogRepository = {
      findPublishedProducts: vi.fn().mockResolvedValue({
        items: [],
        total: 0,
      }),
      findPublishedProductById: vi.fn(),
      findAllCategories: vi.fn(),
    };

    const useCase = new GetProductCatalogUseCase(repo);
    const result = await useCase.execute(DEFAULT_FILTERS);

    expect(result).toEqual({
      data: [],
      meta: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
      },
    });
  });

  it("defensively excludes any inactive product returned by a faulty repository", async () => {
    const repo: CatalogRepository = {
      findPublishedProducts: vi.fn().mockResolvedValue({
        items: [makeProduct({ activo: true }), makeProduct({ id: "inactive-id", activo: false })],
        total: 1,
      }),
      findPublishedProductById: vi.fn(),
      findAllCategories: vi.fn(),
    };

    const useCase = new GetProductCatalogUseCase(repo);
    const result = await useCase.execute(DEFAULT_FILTERS);

    expect(result.data).toHaveLength(1);
    expect(result.data[0].activo).toBe(true);
  });
});

describe("GetProductByIdUseCase", () => {
  it("throws ProductNotFoundError when product does not exist or is inactive", async () => {
    const repoMissing: CatalogRepository = {
      findPublishedProducts: vi.fn(),
      findPublishedProductById: vi.fn().mockResolvedValue(null),
      findAllCategories: vi.fn(),
    };

    const missingUseCase = new GetProductByIdUseCase(repoMissing);
    await expect(
      missingUseCase.execute("d1111111-1111-4111-8111-111111111101")
    ).rejects.toBeInstanceOf(ProductNotFoundError);

    const repoInactive: CatalogRepository = {
      findPublishedProducts: vi.fn(),
      findPublishedProductById: vi.fn().mockResolvedValue(makeProduct({ activo: false })),
      findAllCategories: vi.fn(),
    };

    const inactiveUseCase = new GetProductByIdUseCase(repoInactive);
    await expect(
      inactiveUseCase.execute("d1111111-1111-4111-8111-111111111101")
    ).rejects.toBeInstanceOf(ProductNotFoundError);
  });
});
