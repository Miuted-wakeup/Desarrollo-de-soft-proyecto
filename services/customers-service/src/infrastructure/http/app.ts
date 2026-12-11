import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { GetCustomerProfileUseCase } from "../../application/use-cases/get-customer-profile.use-case";
import { UpdateCustomerProfileUseCase } from "../../application/use-cases/update-customer-profile.use-case";
import type { CustomerRepository } from "../../domain/repositories/customer-repository";
import { CustomerProfileController } from "./controllers/customer-profile.controller";
import type { AuthMiddlewareConfig } from "./middlewares/auth.middleware";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";
import { openApiSpec, openApiYaml } from "./openapi";
import { createCachedReadinessCheck } from "./readiness-cache";
import { createCustomerRoutes } from "./routes/customer.routes";

export interface AppDependencies {
  readonly customerRepository: CustomerRepository;
  readonly config: Omit<AuthMiddlewareConfig, "GATEWAY_INTERNAL_SECRET"> &
    Partial<Pick<AuthMiddlewareConfig, "GATEWAY_INTERNAL_SECRET">>;
  readonly checkReadiness?: () => Promise<boolean>;
  readonly readinessCacheTtlMs?: number;
  readonly readinessNow?: () => number;
}

export function createApp({
  customerRepository,
  config,
  checkReadiness,
  readinessCacheTtlMs,
  readinessNow,
}: AppDependencies): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors());
  app.use(express.json({ limit: "16kb" }));

  const runReadinessCheck = checkReadiness
    ? createCachedReadinessCheck(checkReadiness, {
        ttlMs: readinessCacheTtlMs,
        now: readinessNow,
      })
    : null;

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", service: "customers-service" });
  });

  app.get("/ready", async (_req, res) => {
    if (!runReadinessCheck) {
      res.status(200).json({ status: "ok", service: "customers-service" });
      return;
    }

    const result = await runReadinessCheck();
    res.setHeader("X-Readiness-Cache", result.cached ? "hit" : "miss");

    if (!result.ready) {
      res.status(503).json({
        error: {
          code: "NOT_READY",
          message: "Base de datos no disponible",
        },
      });
      return;
    }

    res.status(200).json({ status: "ok", service: "customers-service" });
  });

  app.get("/openapi.json", (_req, res) => {
    res.status(200).json(openApiSpec);
  });

  app.get("/openapi.yaml", (_req, res) => {
    res.status(200).type("application/yaml; charset=utf-8").send(openApiYaml);
  });

  app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: "Mapromet — Customers Service API",
    })
  );

  const getCustomerProfileUseCase = new GetCustomerProfileUseCase(customerRepository);
  const updateCustomerProfileUseCase = new UpdateCustomerProfileUseCase(customerRepository);
  const customerProfileController = new CustomerProfileController(
    getCustomerProfileUseCase,
    updateCustomerProfileUseCase
  );

  app.use("/customers", createCustomerRoutes(customerProfileController, config));

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Recurso no encontrado",
      },
    });
  });

  app.use(errorHandlerMiddleware);

  return app;
}
