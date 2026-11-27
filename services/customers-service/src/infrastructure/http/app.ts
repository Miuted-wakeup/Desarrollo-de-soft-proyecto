import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { GetCustomerProfileUseCase } from "../../application/use-cases/get-customer-profile.use-case";
import type { AppConfig } from "../../config/env";
import type { CustomerRepository } from "../../domain/repositories/customer-repository";
import { CustomerProfileController } from "./controllers/customer-profile.controller";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";
import { openApiSpec } from "./openapi";
import { createCustomerRoutes } from "./routes/customer.routes";

export interface AppDependencies {
  readonly customerRepository: CustomerRepository;
  readonly config: Pick<AppConfig, "AUTH_MODE" | "JWT_SECRET" | "GATEWAY_INTERNAL_SECRET">;
}

export function createApp({ customerRepository, config }: AppDependencies): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", service: "customers-service" });
  });

  app.get("/openapi.json", (_req, res) => {
    res.status(200).json(openApiSpec);
  });

  app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: "Mapromet — Customers Service API",
    })
  );

  const getCustomerProfileUseCase = new GetCustomerProfileUseCase(customerRepository);
  const customerProfileController = new CustomerProfileController(getCustomerProfileUseCase);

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
