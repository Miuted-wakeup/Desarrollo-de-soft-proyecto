export type OrderStatus =
  "recibido" | "en_produccion" | "despachado" | "entregado" | "cancelado";

export interface OrderLine {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface StatusChange {
  status: OrderStatus;
  comment: string | null;
  changedAt: Date;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  orderedAt: Date;
  estimatedDelivery: Date | null;
  deliveryAddress: string | null;
  total: number;
  notes: string | null;
  updatedAt: Date;
  lines: OrderLine[];
  history: StatusChange[];
}

export interface OrderRepository {
  findByCustomer(
    customerId: string,
    page: number,
    limit: number,
  ): Promise<{ items: Order[]; total: number }>;
  /** Devuelve el pedido SOLO si pertenece al cliente. */
  findByIdAndCustomer(
    orderId: string,
    customerId: string,
  ): Promise<Order | null>;
}
