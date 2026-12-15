import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { RequestUseCases } from "../../application/request.use-cases";
import type { RequestRepository } from "../../domain/request";
import type { AuthMiddlewareConfig } from "./middlewares/auth.middleware";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";
import { openApiSpec, openApiYaml } from "./openapi";
import { createCachedReadinessCheck } from "./readiness-cache";
import { createRequestRoutes } from "./routes";
export interface AppDependencies {
  readonly requestRepository: RequestRepository;
  readonly config: Omit<AuthMiddlewareConfig, "GATEWAY_INTERNAL_SECRET"> &
    Partial<Pick<AuthMiddlewareConfig, "GATEWAY_INTERNAL_SECRET">>;
  readonly checkReadiness?: () => Promise<boolean>;
  readonly readinessCacheTtlMs?: number;
  readonly readinessNow?: () => number;
}

export function createApp({
  requestRepository,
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
    res.status(200).json({ status: "ok", service: "requests-service" });
  });

  app.get("/ready", async (_req, res) => {
    if (!runReadinessCheck) {
      res.status(200).json({ status: "ok", service: "requests-service" });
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

    res.status(200).json({ status: "ok", service: "requests-service" });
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
      customSiteTitle: "Mapromet — Requests Service API",
    })
  );

  app.use("/requests", createRequestRoutes(new RequestUseCases(requestRepository), config));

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
