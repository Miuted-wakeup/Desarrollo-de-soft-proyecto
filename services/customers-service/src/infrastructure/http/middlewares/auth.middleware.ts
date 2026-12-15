import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import type { AppConfig } from "../../../config/env";
import type { AuthenticatedIdentity, UserRole } from "../../../domain/entities/customer";
import { ForbiddenError, UnauthorizedError } from "../../../domain/errors/domain-errors";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthenticatedIdentity;
    }
  }
}

const roleSchema = z.enum(["cliente", "administrador"]);

const jwtClaimsSchema = z
  .object({
    sub: z.string().uuid().optional(),
    userId: z.string().uuid().optional(),
    role: roleSchema.optional(),
    rol: roleSchema.optional(),
  })
  .transform((claims, ctx): AuthenticatedIdentity => {
    const userId = claims.sub ?? claims.userId;
    const role = claims.role ?? claims.rol;

    if (!userId || !role) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Token payload missing required identity claims",
      });
      return z.NEVER;
    }

    return { userId, role };
  });

const gatewayHeadersSchema = z.object({
  userId: z.string().uuid(),
  role: roleSchema,
});

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function extractBearerToken(authorizationHeader: string | undefined): string | null {
  if (!authorizationHeader) {
    return null;
  }
  const [scheme, token, ...rest] = authorizationHeader.trim().split(/\s+/);
  if (rest.length > 0 || !scheme || scheme.toLowerCase() !== "bearer" || !token) {
    return null;
  }
  return token;
}

export type AuthMiddlewareConfig = Pick<
  AppConfig,
  "AUTH_MODE" | "JWT_SECRET" | "GATEWAY_INTERNAL_SECRET"
> &
  Partial<Pick<AppConfig, "JWT_ISSUER" | "JWT_AUDIENCE">>;

/**
 * T3T1-100 / ADR-004 / ADR-005:
 * Extracts and verifies the authenticated identity from JWT (default)
 * or trusted API Gateway headers protected by a shared internal secret.
 */
export function createAuthMiddleware(config: AuthMiddlewareConfig) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (config.AUTH_MODE === "gateway-headers") {
        const providedSecret = req.header("x-gateway-secret");
        if (
          !config.GATEWAY_INTERNAL_SECRET ||
          !providedSecret ||
          !safeEqual(providedSecret, config.GATEWAY_INTERNAL_SECRET)
        ) {
          throw new UnauthorizedError("Origen de solicitud no autorizado");
        }

        const parsedHeaders = gatewayHeadersSchema.safeParse({
          userId: req.header("x-user-id"),
          role: req.header("x-user-role"),
        });

        if (!parsedHeaders.success) {
          throw new UnauthorizedError("Cabeceras de identidad inválidas o incompletas");
        }

        req.auth = parsedHeaders.data;
        next();
        return;
      }

      const token = extractBearerToken(req.header("authorization"));
      if (!token || !config.JWT_SECRET) {
        throw new UnauthorizedError("Token de acceso ausente o mal formado");
      }

      const verifyOptions: jwt.VerifyOptions = {
        algorithms: ["HS256"],
        ...(config.JWT_ISSUER ? { issuer: config.JWT_ISSUER } : {}),
        ...(config.JWT_AUDIENCE ? { audience: config.JWT_AUDIENCE } : {}),
      };

      const decoded = jwt.verify(token, config.JWT_SECRET, verifyOptions);

      const parsedClaims = jwtClaimsSchema.safeParse(decoded);
      if (!parsedClaims.success) {
        throw new UnauthorizedError("Claims de identidad inválidos en el token");
      }

      req.auth = parsedClaims.data;
      next();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        next(error);
        return;
      }
      next(new UnauthorizedError("Token de acceso inválido o expirado"));
    }
  };
}

/**
 * RBAC enforcement (ADR-004 / RNF-01).
 */
export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new UnauthorizedError());
      return;
    }

    if (!allowedRoles.includes(req.auth.role)) {
      next(new ForbiddenError("Tu rol no está autorizado para ejecutar esta operación"));
      return;
    }

    next();
  };
}
