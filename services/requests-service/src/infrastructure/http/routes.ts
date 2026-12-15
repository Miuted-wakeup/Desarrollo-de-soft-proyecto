import { Router, type NextFunction, type Request, type Response } from "express";
import { z, type ZodTypeAny } from "zod";
import type { RequestUseCases } from "../../application/request.use-cases";
import { ValidationError } from "../../domain/errors";
import { REQUEST_STATUSES, REQUEST_TYPES } from "../../domain/request";
import {
  createAuthMiddleware,
  requireRoles,
  type AuthMiddlewareConfig,
} from "./middlewares/auth.middleware";

const createSchema = z
  .object({
    tipo: z.enum(REQUEST_TYPES),
    asunto: z.string().trim().min(1).max(150),
    descripcion: z.string().trim().min(1).max(4000),
    pedidoId: z.string().uuid().optional(),
  })
  .strict();

const filterSchema = z
  .object({
    tipo: z.enum(REQUEST_TYPES).optional(),
    estado: z.enum(REQUEST_STATUSES).optional(),
  })
  .strict();

const idSchema = z.string().uuid();

function parse<S extends ZodTypeAny>(schema: S, value: unknown): z.infer<S> {
  const result = schema.safeParse(value);
  if (!result.success) {
    const detail = result.error.issues
      .map((i) => `${i.path.join(".") || "body"}: ${i.message}`)
      .join("; ");
    throw new ValidationError(detail);
  }
  return result.data;
}

type Handler = (req: Request, res: Response) => Promise<void>;
const handle = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => {
  fn(req, res).catch(next);
};

export function createRequestRoutes(
  useCases: RequestUseCases,
  config: AuthMiddlewareConfig
): Router {
  const router = Router();
  router.use(createAuthMiddleware(config), requireRoles("cliente"));

  router.post(
    "/",
    handle(async (req, res) => {
      const body = parse(createSchema, req.body);
      const created = await useCases.create(req.auth!.userId, body);
      res.status(201).location(`/requests/${created.id}`).json({ data: created });
    })
  );

  router.get(
    "/",
    handle(async (req, res) => {
      const filters = parse(filterSchema, req.query);
      res.json({ data: await useCases.list(req.auth!.userId, filters) });
    })
  );

  router.get(
    "/:id",
    handle(async (req, res) => {
      const id = parse(idSchema, req.params.id);
      res.json({ data: await useCases.getById(req.auth!.userId, id) });
    })
  );

  return router;
}
