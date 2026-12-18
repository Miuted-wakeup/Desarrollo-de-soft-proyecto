import type { Prisma, PrismaClient } from "../../../generated/client";
import type {
  CatalogQueryFilters,
  Category,
  PaginatedProducts,
  Product,
} from "../../domain/entities/product";
import type { CatalogRepository } from "../../domain/repositories/catalog-repository";

const PRODUCT_SELECT = {
  id: true,
  categoriaId: true,
  sku: true,
  nombre: true,
  descripcion: true,
  material: true,
  presentacion: true,
  precioReferencia: true,
  imagenUrl: true,
  activo: true,
  creadoEn: true,
  actualizadoEn: true,
  categoria: {
    select: {
      id: true,
      nombre: true,
      descripcion: true,
    },
  },
} as const;

type PrismaProductRecord = Prisma.ProductoGetPayload<{ select: typeof PRODUCT_SELECT }>;

function mapProduct(record: PrismaProductRecord): Product {
  return {
    id: record.id,
    categoriaId: record.categoriaId,
    sku: record.sku,
    nombre: record.nombre,
    descripcion: record.descripcion,
    material: record.material,
    presentacion: record.presentacion,
    precioReferencia: record.precioReferencia === null ? null : Number(record.precioReferencia),
    imagenUrl: record.imagenUrl,
    activo: record.activo,
    creadoEn: record.creadoEn,
    actualizadoEn: record.actualizadoEn,
    categoria: {
      id: record.categoria.id,
      nombre: record.categoria.nombre,
      descripcion: record.categoria.descripcion,
    },
  };
}

export class PrismaCatalogRepository implements CatalogRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findPublishedProducts(filters: CatalogQueryFilters): Promise<PaginatedProducts> {
    const where: Prisma.ProductoWhereInput = {
      activo: true,
    };

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: "insensitive" } },
        { descripcion: { contains: filters.search, mode: "insensitive" } },
        { sku: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    if (filters.categoriaId) {
      where.categoriaId = filters.categoriaId;
    }

    if (filters.categoria) {
      where.categoria = {
        nombre: { contains: filters.categoria, mode: "insensitive" },
      };
    }

    if (filters.material) {
      where.material = {
        equals: filters.material,
        mode: "insensitive",
      };
    }

    if (filters.precioMin !== undefined || filters.precioMax !== undefined) {
      where.precioReferencia = {
        ...(filters.precioMin !== undefined ? { gte: filters.precioMin } : {}),
        ...(filters.precioMax !== undefined ? { lte: filters.precioMax } : {}),
      };
    }

    const orderBy: Prisma.ProductoOrderByWithRelationInput[] = [
      { [filters.sortBy]: filters.sortOrder },
      { id: "asc" },
    ];

    const skip = (filters.page - 1) * filters.limit;

    const [records, total] = await this.prisma.$transaction([
      this.prisma.producto.findMany({
        where,
        select: PRODUCT_SELECT,
        orderBy,
        skip,
        take: filters.limit,
      }),
      this.prisma.producto.count({ where }),
    ]);

    return {
      items: records.map(mapProduct),
      total,
    };
  }

  async findPublishedProductById(productId: string): Promise<Product | null> {
    const record = await this.prisma.producto.findFirst({
      where: {
        id: productId,
        activo: true,
      },
      select: PRODUCT_SELECT,
    });

    return record ? mapProduct(record) : null;
  }

  async findAllCategories(): Promise<readonly Category[]> {
    return this.prisma.categoria.findMany({
      orderBy: { nombre: "asc" },
      select: {
        id: true,
        nombre: true,
        descripcion: true,
      },
    });
  }
}
