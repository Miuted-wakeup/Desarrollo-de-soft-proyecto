import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { GetProductByIdUseCase } from "../../application/use-cases/get-product-by-id.use-case";
import { GetProductCatalogUseCase } from "../../application/use-cases/get-product-catalog.use-case";
import { ListCategoriesUseCase } from "../../application/use-cases/list-categories.use-case";
import type { CatalogRepository } from "../../domain/repositories/catalog-repository";
import { CatalogController } from "./controllers/catalog.controller";
import type { AuthMiddlewareConfig } from "./middlewares/auth.middleware";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";
import { openApiSpec, openApiYaml } from "./openapi";
import { createCachedReadinessCheck } from "./readiness-cache";
import { createCatalogRoutes } from "./routes/catalog.routes";

export interface AppDependencies {
  readonly catalogRepository: CatalogRepository;
  readonly config: Omit<AuthMiddlewareConfig, "GATEWAY_INTERNAL_SECRET"> &
    Partial<Pick<AuthMiddlewareConfig, "GATEWAY_INTERNAL_SECRET">>;
  readonly checkReadiness?: () => Promise<boolean>;
  readonly readinessCacheTtlMs?: number;
  readonly readinessNow?: () => number;
}

export function createApp({
  catalogRepository,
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
    res.status(200).json({ status: "ok", service: "catalog-service" });
  });

  app.get("/ready", async (_req, res) => {
    if (!runReadinessCheck) {
      res.status(200).json({ status: "ok", service: "catalog-service" });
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

    res.status(200).json({ status: "ok", service: "catalog-service" });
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
      customSiteTitle: "Mapromet — Catalog Service API",
    })
  );

  const getProductCatalogUseCase = new GetProductCatalogUseCase(catalogRepository);
  const getProductByIdUseCase = new GetProductByIdUseCase(catalogRepository);
  const listCategoriesUseCase = new ListCategoriesUseCase(catalogRepository);
  const catalogController = new CatalogController(
    getProductCatalogUseCase,
    getProductByIdUseCase,
    listCategoriesUseCase
  );

  app.use("/catalog", createCatalogRoutes(catalogController, config));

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
