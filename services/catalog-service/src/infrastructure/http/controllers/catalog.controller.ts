import type { NextFunction, Request, Response } from "express";
import type { GetProductByIdUseCase } from "../../../application/use-cases/get-product-by-id.use-case";
import type { GetProductCatalogUseCase } from "../../../application/use-cases/get-product-catalog.use-case";
import type { ListCategoriesUseCase } from "../../../application/use-cases/list-categories.use-case";
import { parseCatalogQuery, parseProductIdParam } from "../validation/catalog-query.schema";

export class CatalogController {
  constructor(
    private readonly getProductCatalogUseCase: GetProductCatalogUseCase,
    private readonly getProductByIdUseCase: GetProductByIdUseCase,
    private readonly listCategoriesUseCase: ListCategoriesUseCase
  ) {}

  /**
   * GET /catalog/products — QRY-CAT-01 (GetProductCatalog / T3T1-64, T3T1-110)
   */
  getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = parseCatalogQuery(req.query as Record<string, unknown>);
      const page = await this.getProductCatalogUseCase.execute(filters);
      res.status(200).json(page);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /catalog/products/:id — Published product detail
   */
  getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const productId = parseProductIdParam(req.params.id);
      const product = await this.getProductByIdUseCase.execute(productId);
      res.status(200).json({ data: product });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /catalog/categories — Available product categories
   */
  getCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.listCategoriesUseCase.execute();
      res.status(200).json({ data: categories });
    } catch (error) {
      next(error);
    }
  };
}
