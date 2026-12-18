import type { CatalogQueryFilters } from "../../domain/entities/product";
import type { CatalogRepository } from "../../domain/repositories/catalog-repository";
import { toProductCatalogItemDto, type CatalogPageDto } from "../dtos/catalog.dto";

/**
 * QRY-CAT-01 — GetProductCatalog (RF-03, JS-04, T3T1-64, T3T1-110).
 * Returns paginated published products (`activo === true`), handling empty lists cleanly.
 */
export class GetProductCatalogUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  async execute(filters: CatalogQueryFilters): Promise<CatalogPageDto> {
    const result = await this.catalogRepository.findPublishedProducts(filters);
    const publishedItems = result.items.filter((item) => item.activo === true);
    const total = result.total;
    const totalPages = total === 0 ? 0 : Math.ceil(total / filters.limit);

    return {
      data: publishedItems.map(toProductCatalogItemDto),
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages,
      },
    };
  }
}
