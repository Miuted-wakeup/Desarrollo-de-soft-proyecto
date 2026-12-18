import { describe, it, expect } from "vitest";
import { GetCustomerOrders } from "../../src/application/getCustomerOrders";
import { GetOrderStatus } from "../../src/application/getOrderStatus";
import { OrderNotFoundError } from "../../src/domain/errors";
import {
  CLIENTE_A,
  CLIENTE_B,
  PEDIDO_A1,
  PEDIDO_B1,
  seededRepo,
} from "../helpers";

describe("GetCustomerOrders", () => {
  it("devuelve solo los pedidos del cliente", async () => {
    const res = await new GetCustomerOrders(seededRepo()).execute({
      customerId: CLIENTE_A,
      page: 1,
      limit: 20,
    });
    expect(res.data).toHaveLength(1);
    expect(res.data[0].numeroPedido).toBe("PED-2026-0001");
    expect(res.meta).toEqual({ page: 1, limit: 20, total: 1, totalPages: 1 });
  });
});

describe("GetOrderStatus", () => {
  it("devuelve estado e historial de un pedido propio", async () => {
    const res = await new GetOrderStatus(seededRepo()).execute({
      customerId: CLIENTE_A,
      orderId: PEDIDO_A1,
    });
    expect(res.estado).toBe("en_produccion");
    expect(res.historial).toHaveLength(2);
  });

  it("lanza NotFound para un pedido ajeno", async () => {
    await expect(
      new GetOrderStatus(seededRepo()).execute({
        customerId: CLIENTE_A,
        orderId: PEDIDO_B1,
      }),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
  });
});

void CLIENTE_B;
