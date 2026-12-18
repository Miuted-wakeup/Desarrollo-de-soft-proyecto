import { PrismaClient, Prisma } from "../../../generated/client";
import { Order, OrderRepository, OrderStatus } from "../../domain/order";

type PedidoFull = Prisma.PedidoGetPayload<{
  include: { detalles: true; historial: true };
}>;

const toDomain = (p: PedidoFull): Order => ({
  id: p.id,
  orderNumber: p.numeroPedido,
  customerId: p.clienteId,
  status: p.estado as OrderStatus,
  orderedAt: p.fechaPedido,
  estimatedDelivery: p.fechaEntregaEstimada,
  deliveryAddress: p.direccionEntrega,
  total: p.total.toNumber(),
  notes: p.observaciones,
  updatedAt: p.actualizadoEn,
  lines: p.detalles.map((d) => ({
    productId: d.productoId,
    productName: d.nombreProducto,
    quantity: d.cantidad,
    unitPrice: d.precioUnitario.toNumber(),
    subtotal: d.subtotal.toNumber(),
  })),
  history: p.historial.map((h) => ({
    status: h.estado as OrderStatus,
    comment: h.comentario,
    changedAt: h.cambiadoEn,
  })),
});

export class PrismaOrderRepository implements OrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByCustomer(customerId: string, page: number, limit: number) {
    const where = { clienteId: customerId };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.pedido.findMany({
        where,
        orderBy: { fechaPedido: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          detalles: true,
          historial: { orderBy: { cambiadoEn: "asc" } },
        },
      }),
      this.prisma.pedido.count({ where }),
    ]);
    return { items: rows.map(toDomain), total };
  }

  async findByIdAndCustomer(orderId: string, customerId: string) {
    // El filtro por clienteId va EN la consulta: un pedido ajeno nunca sale de la BD.
    const row = await this.prisma.pedido.findFirst({
      where: { id: orderId, clienteId: customerId },
      include: {
        detalles: true,
        historial: { orderBy: { cambiadoEn: "asc" } },
      },
    });
    return row ? toDomain(row) : null;
  }
}
