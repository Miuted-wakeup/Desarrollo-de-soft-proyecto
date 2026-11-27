import { Router } from "express";
import type { AppConfig } from "../../../config/env";
import type { CustomerProfileController } from "../controllers/customer-profile.controller";
import { createAuthMiddleware, requireRoles } from "../middlewares/auth.middleware";

export function createCustomerRoutes(
  controller: CustomerProfileController,
  config: Pick<AppConfig, "AUTH_MODE" | "JWT_SECRET" | "GATEWAY_INTERNAL_SECRET">
): Router {
  const router = Router();
  const authenticate = createAuthMiddleware(config);

  router.get("/me", authenticate, requireRoles("cliente"), controller.getOwnProfile);

  return router;
}
