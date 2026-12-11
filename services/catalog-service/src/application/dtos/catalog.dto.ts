import type { Category, Product } from "../../domain/entities/product";

export interface CategoryDto {
  readonly id: string;
  readonly nombre: string;
  readonly descripcion: string | null;
}

export interface ProductCatalogItemDto {
  readonly id: string;
  readonly sku: string;
  readonly nombre: string;
  readonly descripcion: string | null;
  readonly material: string | null;
  readonly presentacion: string | null;
  readonly precioReferencia: number | null;
  readonly imagenUrl: string | null;
  readonly activo: boolean;
  readonly categoria: CategoryDto;
  readonly creadoEn: string;
  readonly actualizadoEn: string;
}

export interface CatalogPaginationMetaDto {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

export interface CatalogPageDto {
  readonly data: readonly ProductCatalogItemDto[];
  readonly meta: CatalogPaginationMetaDto;
}

export function toCategoryDto(category: Category): CategoryDto {
  return {
    id: category.id,
    nombre: category.nombre,
    descripcion: category.descripcion,
  };
}

/**
 * Explicit allowlist projection for QRY-CAT-01 (GetProductCatalog).
 */
export function toProductCatalogItemDto(product: Product): ProductCatalogItemDto {
  return {
    id: product.id,
    sku: product.sku,
    nombre: product.nombre,
    descripcion: product.descripcion,
    material: product.material,
    presentacion: product.presentacion,
    precioReferencia: product.precioReferencia,
    imagenUrl: product.imagenUrl,
    activo: product.activo,
    categoria: toCategoryDto(product.categoria),
    creadoEn: product.creadoEn.toISOString(),
    actualizadoEn: product.actualizadoEn.toISOString(),
  };
}
