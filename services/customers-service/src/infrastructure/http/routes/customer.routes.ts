import { Router } from "express";
import type { CustomerProfileController } from "../controllers/customer-profile.controller";
import {
  createAuthMiddleware,
  requireRoles,
  type AuthMiddlewareConfig,
} from "../middlewares/auth.middleware";

export function createCustomerRoutes(
  controller: CustomerProfileController,
  config: AuthMiddlewareConfig
): Router {
  const router = Router();
  const authenticate = createAuthMiddleware(config);

  router.get("/me", authenticate, requireRoles("cliente"), controller.getOwnProfile);
  router.patch("/me", authenticate, requireRoles("cliente"), controller.updateOwnProfile);

  return router;
}
