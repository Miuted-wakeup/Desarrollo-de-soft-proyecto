export type UserRole = "cliente" | "administrador";

export interface AuthenticatedIdentity {
  readonly userId: string;
  readonly role: UserRole;
}

export interface Category {
  readonly id: string;
  readonly nombre: string;
  readonly descripcion: string | null;
}

export interface Product {
  readonly id: string;
  readonly categoriaId: string;
  readonly sku: string;
  readonly nombre: string;
  readonly descripcion: string | null;
  readonly material: string | null;
  readonly presentacion: string | null;
  readonly precioReferencia: number | null;
  readonly imagenUrl: string | null;
  readonly activo: boolean;
  readonly creadoEn: Date;
  readonly actualizadoEn: Date;
  readonly categoria: Category;
}

export type CatalogSortField = "nombre" | "precioReferencia" | "creadoEn";
export type SortOrder = "asc" | "desc";

export interface CatalogQueryFilters {
  readonly search?: string;
  readonly categoriaId?: string;
  readonly categoria?: string;
  readonly material?: string;
  readonly precioMin?: number;
  readonly precioMax?: number;
  readonly sortBy: CatalogSortField;
  readonly sortOrder: SortOrder;
  readonly page: number;
  readonly limit: number;
}

export interface PaginatedProducts {
  readonly items: readonly Product[];
  readonly total: number;
}
