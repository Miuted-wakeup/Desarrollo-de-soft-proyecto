import { Router } from "express";
import type { CatalogController } from "../controllers/catalog.controller";
import {
  createAuthMiddleware,
  requireRoles,
  type AuthMiddlewareConfig,
} from "../middlewares/auth.middleware";

export function createCatalogRoutes(
  controller: CatalogController,
  config: AuthMiddlewareConfig
): Router {
  const router = Router();
  const authenticate = createAuthMiddleware(config);

  router.get("/products", authenticate, requireRoles("cliente"), controller.getProducts);
  router.get("/products/:id", authenticate, requireRoles("cliente"), controller.getProductById);
  router.get("/categories", authenticate, requireRoles("cliente"), controller.getCategories);

  return router;
}
