import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import { asyncRoute, baseApp, finishApp, HttpError } from "@mapromet/platform";
import type { AuthService } from "./auth";
import type { AuthRepository } from "./domain";
const password = z
  .string()
  .min(1)
  .refine((v) => Buffer.byteLength(v, "utf8") <= 72);
const loginBody = z
  .object({
    email: z
      .string()
      .trim()
      .email()
      .max(150)
      .transform((v) => v.toLowerCase()),
    password,
  })
  .strict();
const refreshBody = z
  .object({ refreshToken: z.string().regex(/^[A-Za-z0-9_-]{43}$/) })
  .strict();
export function createAuthApp(service: AuthService, repo: AuthRepository) {
  const app = baseApp("auth-service");
  app.get(
    "/ready",
    asyncRoute(async (_req, res) => {
      try {
        await repo.ready();
        res.json({ status: "ok", service: "auth-service" });
      } catch {
        throw new HttpError(503, "NOT_READY", "Base de datos no disponible");
      }
    }),
  );
  app.use(
    "/auth",
    rateLimit({
      windowMs: 15 * 60000,
      limit: 60,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: {
        error: {
          code: "RATE_LIMITED",
          message: "Demasiadas solicitudes; intenta más tarde",
        },
      },
    }),
  );
  app.post(
    "/auth/login",
    asyncRoute(async (req, res) => {
      const body = loginBody.parse(req.body);
      res.json(await service.login(body.email, body.password));
    }),
  );
  app.post(
    "/auth/refresh",
    asyncRoute(async (req, res) => {
      res.json(await service.refresh(refreshBody.parse(req.body).refreshToken));
    }),
  );
  app.post(
    "/auth/logout",
    asyncRoute(async (req, res) => {
      await service.logout(refreshBody.parse(req.body).refreshToken);
      res.status(204).end();
    }),
  );
  finishApp(app);
  return app;
}
