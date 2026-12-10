import {
  baseApp,
  finishApp,
  asyncRoute,
  HttpError,
  verifyAccess,
  type TokenConfig,
} from "@mapromet/platform";
import { rateLimit } from "express-rate-limit";
export interface GatewayConfig extends TokenConfig {
  AUTH_URL: string;
  CUSTOMERS_URL: string;
  CATALOG_URL: string;
  UPSTREAM_TIMEOUT_MS: number;
}
export function createGatewayApp(config: GatewayConfig) {
  const app = baseApp("api-gateway");
  app.use(
    rateLimit({
      windowMs: 60000,
      limit: 120,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: {
        error: { code: "RATE_LIMITED", message: "Demasiadas solicitudes" },
      },
    }),
  );
  app.use(
    asyncRoute(async (req, res, next) => {
      const auth =
        req.method === "POST" &&
        ["/auth/login", "/auth/refresh", "/auth/logout"].includes(req.path);
      const profile = req.method === "GET" && req.path === "/customers/me";
      const catalog = req.method === "GET" && req.path === "/catalog/products";
      if (!auth && !profile && !catalog) {
        next();
        return;
      }
      if (!auth) {
        const identity = verifyAccess(req.header("authorization"), config);
        if (identity.role !== "cliente")
          throw new HttpError(
            403,
            "FORBIDDEN",
            "Operación exclusiva de clientes",
          );
      }
      const base = auth
        ? config.AUTH_URL
        : profile
          ? config.CUSTOMERS_URL
          : config.CATALOG_URL;
      // Allowlist headers: external x-user-*, x-gateway-*, cookies and forwarding headers never reach services.
      const headers: Record<string, string> = { accept: "application/json" };
      if (!auth) headers.authorization = req.header("authorization")!;
      if (auth) headers["content-type"] = "application/json";
      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        config.UPSTREAM_TIMEOUT_MS,
      );
      try {
        const response = await fetch(base + req.originalUrl, {
          method: req.method,
          headers,
          body: auth ? JSON.stringify(req.body) : undefined,
          redirect: "manual",
          signal: controller.signal,
        });
        if (response.status >= 300 && response.status < 400) {
          controller.abort();
          throw new HttpError(
            502,
            "UPSTREAM_ERROR",
            "Respuesta inválida del servicio",
          );
        }
        if (Number(response.headers.get("content-length") ?? 0) > 1024 * 1024) {
          controller.abort();
          throw new HttpError(
            502,
            "UPSTREAM_ERROR",
            "Respuesta demasiado grande",
          );
        }
        const chunks: Uint8Array[] = [];
        let size = 0;
        if (response.body)
          for await (const chunk of response.body) {
            size += chunk.length;
            if (size > 1024 * 1024) {
              controller.abort();
              throw new HttpError(
                502,
                "UPSTREAM_ERROR",
                "Respuesta demasiado grande",
              );
            }
            chunks.push(chunk);
          }
        const retry = response.headers.get("retry-after");
        if (retry) res.set("Retry-After", retry);
        res.status(response.status);
        if (response.status === 204) {
          res.end();
          return;
        }
        res.type("application/json").send(Buffer.concat(chunks));
      } catch (error) {
        if (error instanceof HttpError) throw error;
        throw new HttpError(
          controller.signal.aborted ? 504 : 502,
          controller.signal.aborted
            ? "UPSTREAM_TIMEOUT"
            : "UPSTREAM_UNAVAILABLE",
          "Servicio temporalmente no disponible",
        );
      } finally {
        clearTimeout(timeout);
      }
    }),
  );
  finishApp(app);
  return app;
}
