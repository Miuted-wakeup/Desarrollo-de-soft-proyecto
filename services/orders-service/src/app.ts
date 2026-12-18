import fs from "fs";
import path from "path";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import { GetCustomerOrders } from "./application/getCustomerOrders";
import { GetOrderStatus } from "./application/getOrderStatus";
import { OrderRepository } from "./domain/order";
import {
  authMiddleware,
  AuthConfig,
} from "./infrastructure/http/authMiddleware";
import { errorHandler } from "./infrastructure/http/errorHandler";
import { ordersRouter } from "./infrastructure/http/ordersRouter";

export interface AppDeps {
  repo: OrderRepository;
  auth: AuthConfig;
  /** Para /ready: devuelve true si la BD responde */
  ping?: () => Promise<boolean>;
}

export const createApp = ({ repo, auth, ping }: AppDeps) => {
  const app = express();

  // Swagger UI en /docs (se monta antes de helmet para que su CSP no lo bloquee)
  const openapi = YAML.parse(
    fs.readFileSync(path.resolve(__dirname, "../docs/openapi.yaml"), "utf8"),
  );
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

  app.use(helmet());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.get("/ready", async (_req, res) => {
    const ok = ping ? await ping().catch(() => false) : true;
    res.status(ok ? 200 : 503).json({ status: ok ? "ready" : "not_ready" });
  });

  app.use(
    "/orders",
    authMiddleware(auth),
    ordersRouter(new GetCustomerOrders(repo), new GetOrderStatus(repo)),
  );

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: "RUTA_NO_ENCONTRADA", message: "Ruta no encontrada" },
    });
  });
  app.use(errorHandler);
  return app;
};
