import type {
  CatalogQueryFilters,
  Category,
  PaginatedProducts,
  Product,
} from "../entities/product";

export interface CatalogRepository {
  findPublishedProducts(filters: CatalogQueryFilters): Promise<PaginatedProducts>;
  findPublishedProductById(productId: string): Promise<Product | null>;
  findAllCategories(): Promise<readonly Category[]>;
}
