import jwt from "jsonwebtoken";
import { Order, OrderRepository } from "../src/domain/order";

export const SECRET = "secreto-de-pruebas-1234567890";

export const USER_A = "aaaaaaaa-1111-4111-8111-111111111111";
export const USER_B = "bbbbbbbb-2222-4222-8222-222222222222";

export const CLIENTE_A = "11111111-1111-4111-8111-111111111111";
export const CLIENTE_B = "22222222-2222-4222-8222-222222222222";

export const PEDIDO_A1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
export const PEDIDO_B1 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";

export const ISSUER = "mapromet-auth";
export const AUDIENCE = "mapromet-portal";

export const makeOrder = (
  id: string,
  customerId: string,
  n: string,
): Order => ({
  id,
  orderNumber: n,
  customerId,
  status: "en_produccion",
  orderedAt: new Date("2026-12-01T14:30:00Z"),
  estimatedDelivery: new Date("2026-12-20"),
  deliveryAddress: "Calle 1",
  total: 125000,
  notes: null,
  updatedAt: new Date("2026-12-02T10:00:00Z"),
  lines: [
    {
      productId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      productName: "Botella PET",
      quantity: 100,
      unitPrice: 1250,
      subtotal: 125000,
    },
  ],
  history: [
    {
      status: "recibido",
      comment: "Pedido recibido",
      changedAt: new Date("2026-12-01T14:30:00Z"),
    },
    {
      status: "en_produccion",
      comment: null,
      changedAt: new Date("2026-12-02T10:00:00Z"),
    },
  ],
});

export class InMemoryOrderRepository implements OrderRepository {
  constructor(public orders: Order[]) {}

  async findByCustomer(customerId: string, page: number, limit: number) {
    const mine = this.orders.filter((o) => o.customerId === customerId);

    return {
      items: mine.slice((page - 1) * limit, page * limit),
      total: mine.length,
    };
  }

  async findByIdAndCustomer(orderId: string, customerId: string) {
    return (
      this.orders.find(
        (o) => o.id === orderId && o.customerId === customerId,
      ) ?? null
    );
  }
}

export const seededRepo = () =>
  new InMemoryOrderRepository([
    makeOrder(PEDIDO_A1, CLIENTE_A, "PED-2026-0001"),
    makeOrder(PEDIDO_B1, CLIENTE_B, "PED-2026-0003"),
  ]);

export const token = (claims: Record<string, unknown>, secret = SECRET) =>
  jwt.sign(claims, secret, {
    algorithm: "HS256",
    expiresIn: "1h",
    issuer: ISSUER,
    audience: AUDIENCE,
  });
