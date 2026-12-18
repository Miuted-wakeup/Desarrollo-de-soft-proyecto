import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { GetCustomerOrders } from "../../application/getCustomerOrders";
import { GetOrderStatus } from "../../application/getOrderStatus";
import { OrderNotFoundError } from "../../domain/errors";

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
const uuid = z.string().uuid();

const wrap =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

export const ordersRouter = (
  getOrders: GetCustomerOrders,
  getStatus: GetOrderStatus,
) => {
  const r = Router();

  // Pedidos del cliente autenticado
  r.get(
    "/me",
    wrap(async (req, res) => {
      const { page, limit } = listQuery.parse(req.query);
      res.json(
        await getOrders.execute({
          customerId: req.auth!.customerId,
          page,
          limit,
        }),
      );
    }),
  );

  // Estado (e historial) de UN pedido propio
  r.get(
    "/me/:orderId/status",
    wrap(async (req, res) => {
      const parsed = uuid.safeParse(req.params.orderId);
      if (!parsed.success) throw new OrderNotFoundError(); // id inválido = igual que inexistente
      res.json(
        await getStatus.execute({
          customerId: req.auth!.customerId,
          orderId: parsed.data,
        }),
      );
    }),
  );

  return r;
};
