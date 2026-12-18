import type { CatalogRepository } from "../../domain/repositories/catalog-repository";
import { toCategoryDto, type CategoryDto } from "../dtos/catalog.dto";

/**
 * Lists product categories available in the catalog.
 */
export class ListCategoriesUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  async execute(): Promise<readonly CategoryDto[]> {
    const categories = await this.catalogRepository.findAllCategories();
    return categories.map(toCategoryDto);
  }
}
