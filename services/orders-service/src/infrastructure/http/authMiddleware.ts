import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { ForbiddenError, UnauthorizedError } from '../../domain/errors';

export interface AuthConfig {
  jwtSecret: string;
  issuer?: string;
  audience?: string;
}
export interface AuthContext {
  userId?: string;
  customerId: string;
  role?: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Verifica el JWT (HS256) y saca el cliente SOLO del claim firmado `cliente_id`.
 * Nunca se lee el cliente desde query, body ni headers del usuario.
 */
export const authMiddleware = (cfg: AuthConfig): RequestHandler => (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next(new UnauthorizedError());

  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(header.slice(7), cfg.jwtSecret, {
      algorithms: ['HS256'],
      issuer: cfg.issuer,
      audience: cfg.audience,
    }) as jwt.JwtPayload;
  } catch {
    return next(new UnauthorizedError());
  }

  const customerId = payload.cliente_id;
  if (typeof customerId !== 'string' || !UUID.test(customerId)) return next(new ForbiddenError());

  req.auth = { userId: payload.sub, customerId, role: payload.role };
  next();
};
