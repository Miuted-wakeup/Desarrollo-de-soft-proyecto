import { ProductNotFoundError } from "../../domain/errors/domain-errors";
import type { CatalogRepository } from "../../domain/repositories/catalog-repository";
import { toProductCatalogItemDto, type ProductCatalogItemDto } from "../dtos/catalog.dto";

/**
 * Retrieves a single published product by ID. Returns 404 when not found or inactive.
 */
export class GetProductByIdUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  async execute(productId: string): Promise<ProductCatalogItemDto> {
    const product = await this.catalogRepository.findPublishedProductById(productId);

    if (!product || !product.activo) {
      throw new ProductNotFoundError();
    }

    return toProductCatalogItemDto(product);
  }
}
