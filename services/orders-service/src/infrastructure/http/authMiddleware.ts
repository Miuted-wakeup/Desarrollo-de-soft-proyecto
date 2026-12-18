import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import {
  ForbiddenError,
  UnauthorizedError,
  CustomerProfileNotFoundError,
  CustomersUnavailableError,
  InvalidCustomersResponseError,
} from "../../domain/errors";

export interface AuthConfig {
  jwtSecret: string;
  issuer?: string;
  audience?: string;
  customersUrl: string;
  fetchImpl?: typeof fetch;
}

export interface AuthContext {
  userId: string;
  customerId: string;
  role: "cliente";
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const identitySchema = z.object({
  sub: z.string().uuid(),
  role: z.enum(["cliente", "administrador"]),
});

const customerProfileResponseSchema = z.object({
  data: z.object({
    id: z.string().uuid(),
    usuarioId: z.string().uuid(),
  }),
});

export const authMiddleware = (cfg: AuthConfig): RequestHandler => {
  const fetchImpl = cfg.fetchImpl ?? fetch;

  return async (req, _res, next) => {
    try {
      const header = req.headers.authorization;

      if (!header || !header.startsWith("Bearer ")) {
        throw new UnauthorizedError();
      }

      const token = header.slice(7).trim();

      if (!token) {
        throw new UnauthorizedError();
      }

      let payload: jwt.JwtPayload;

      try {
        const verified = jwt.verify(token, cfg.jwtSecret, {
          algorithms: ["HS256"],
          issuer: cfg.issuer,
          audience: cfg.audience,
        });

        if (typeof verified === "string") {
          throw new Error("JWT payload inválido");
        }

        payload = verified;
      } catch {
        throw new UnauthorizedError();
      }

      const identity = identitySchema.safeParse(payload);

      if (!identity.success) {
        throw new UnauthorizedError();
      }

      if (identity.data.role !== "cliente") {
        throw new ForbiddenError();
      }

      const customersUrl = cfg.customersUrl.replace(/\/+$/, "");

      let response: Response;

      try {
        response = await fetchImpl(`${customersUrl}/customers/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(5000),
        });
      } catch {
        throw new CustomersUnavailableError();
      }

      if (response.status === 401) {
        throw new UnauthorizedError();
      }

      if (response.status === 403 || response.status === 404) {
        throw new CustomerProfileNotFoundError();
      }

      if (!response.ok) {
        throw new CustomersUnavailableError();
      }

      let body: unknown;

      try {
        body = await response.json();
      } catch {
        throw new InvalidCustomersResponseError();
      }

      const profile = customerProfileResponseSchema.safeParse(body);

      if (!profile.success) {
        throw new InvalidCustomersResponseError();
      }

      if (profile.data.data.usuarioId !== identity.data.sub) {
        throw new InvalidCustomersResponseError();
      }

      if (!UUID.test(profile.data.data.id)) {
        throw new InvalidCustomersResponseError();
      }

      req.auth = {
        userId: identity.data.sub,
        customerId: profile.data.data.id,
        role: "cliente",
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};
