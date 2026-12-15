import { Order } from '../domain/order';

const dateOnly = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

export const toOrderDto = (o: Order) => ({
  id: o.id,
  numeroPedido: o.orderNumber,
  estado: o.status,
  fechaPedido: o.orderedAt.toISOString(),
  fechaEntregaEstimada: dateOnly(o.estimatedDelivery),
  direccionEntrega: o.deliveryAddress,
  total: o.total,
  observaciones: o.notes,
  detalles: o.lines.map((l) => ({
    productoId: l.productId,
    nombreProducto: l.productName,
    cantidad: l.quantity,
    precioUnitario: l.unitPrice,
    subtotal: l.subtotal,
  })),
});

export const toStatusDto = (o: Order) => ({
  id: o.id,
  numeroPedido: o.orderNumber,
  estado: o.status,
  fechaEntregaEstimada: dateOnly(o.estimatedDelivery),
  actualizadoEn: o.updatedAt.toISOString(),
  historial: o.history.map((h) => ({
    estado: h.status,
    comentario: h.comment,
    cambiadoEn: h.changedAt.toISOString(),
  })),
});
