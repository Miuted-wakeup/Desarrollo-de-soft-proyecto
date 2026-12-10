import express, {
  type Express,
  type ErrorRequestHandler,
  type RequestHandler,
} from "express";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import { z, ZodError } from "zod";
export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export function baseApp(service: string): Express {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", false);
  app.use(helmet({ strictTransportSecurity: false }));
  app.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use(express.json({ limit: "16kb" }));
  app.get("/health", (_req, res) => res.json({ status: "ok", service }));
  return app;
}
export function finishApp(app: Express) {
  app.use((_req, _res, next) =>
    next(new HttpError(404, "NOT_FOUND", "Recurso no encontrado")),
  );
  const handler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ZodError) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Datos de entrada inválidos",
        },
      });
      return;
    }
    if (err instanceof HttpError) {
      res
        .status(err.status)
        .json({ error: { code: err.code, message: err.message } });
      return;
    }
    const status =
      err?.type === "entity.too.large"
        ? 413
        : err?.type === "entity.parse.failed"
          ? 400
          : 500;
    res.status(status).json({
      error: {
        code: status === 500 ? "INTERNAL_ERROR" : "INVALID_BODY",
        message:
          status === 500
            ? "Error interno del servicio"
            : "Cuerpo de solicitud inválido",
      },
    });
  };
  app.use(handler);
}
export const identitySchema = z.object({
  sub: z.string().uuid(),
  role: z.enum(["cliente", "administrador"]),
  iat: z.number(),
  exp: z.number(),
});
export type Identity = z.infer<typeof identitySchema>;
export const tokenConfigSchema = z.object({
  JWT_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().default("mapromet-auth"),
  JWT_AUDIENCE: z.string().default("mapromet-portal"),
  ACCESS_TOKEN_SECONDS: z.coerce.number().int().min(60).max(900).default(900),
});
export type TokenConfig = z.infer<typeof tokenConfigSchema>;
export function accessToken(
  user: { id: string; rol: string },
  config: TokenConfig,
) {
  return jwt.sign({ role: user.rol }, config.JWT_SECRET, {
    algorithm: "HS256",
    subject: user.id,
    issuer: config.JWT_ISSUER,
    audience: config.JWT_AUDIENCE,
    expiresIn: config.ACCESS_TOKEN_SECONDS,
  });
}
export function verifyAccess(
  header: string | undefined,
  config: TokenConfig,
): Identity {
  const match = header?.match(/^Bearer ([^\s]+)$/i);
  try {
    if (!match) throw Error();
    return identitySchema.parse(
      jwt.verify(match[1], config.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: config.JWT_ISSUER,
        audience: config.JWT_AUDIENCE,
      }),
    );
  } catch {
    throw new HttpError(
      401,
      "UNAUTHORIZED",
      "Token de acceso inválido o ausente",
    );
  }
}
export function asyncRoute(fn: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
export function listen(
  app: Express,
  port: number,
  onClose?: () => Promise<void>,
) {
  const server = app.listen(port, () =>
    console.log("HTTP listening on " + port),
  );
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  for (const signal of ["SIGINT", "SIGTERM"])
    process.once(signal, () => {
      server.close(() => {
        void Promise.resolve(onClose?.()).finally(() => process.exit(0));
      });
      setTimeout(() => process.exit(1), 10000).unref();
    });
  return server;
}
