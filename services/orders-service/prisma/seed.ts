import { PrismaClient, EstadoPedido } from '@prisma/client';

const prisma = new PrismaClient();

// IDs fijos para poder probar el aislamiento entre dos clientes.
export const CLIENTE_A = '11111111-1111-4111-8111-111111111111';
export const CLIENTE_B = '22222222-2222-4222-8222-222222222222';

type Seed = {
  numero: string;
  clienteId: string;
  estado: EstadoPedido;
  entrega: string | null;
  direccion: string;
  lineas: { nombre: string; cantidad: number; precio: number }[];
  historial: { estado: EstadoPedido; comentario: string }[];
};

const pedidos: Seed[] = [
  {
    numero: 'PED-2026-0001', clienteId: CLIENTE_A, estado: 'en_produccion', entrega: '2026-12-20',
    direccion: 'Calle 10 # 5-20, Cali',
    lineas: [{ nombre: 'Botella PET Cristal 500 ml', cantidad: 100, precio: 1250 }],
    historial: [
      { estado: 'recibido', comentario: 'Pedido recibido' },
      { estado: 'en_produccion', comentario: 'Entró a producción' },
    ],
  },
  {
    numero: 'PED-2026-0002', clienteId: CLIENTE_A, estado: 'entregado', entrega: '2026-11-10',
    direccion: 'Calle 10 # 5-20, Cali',
    lineas: [
      { nombre: 'Tapa rosca 28 mm', cantidad: 500, precio: 150 },
      { nombre: 'Envase HDPE 1 L', cantidad: 200, precio: 980 },
    ],
    historial: [
      { estado: 'recibido', comentario: 'Pedido recibido' },
      { estado: 'despachado', comentario: 'Despachado' },
      { estado: 'entregado', comentario: 'Entregado al cliente' },
    ],
  },
  {
    numero: 'PED-2026-0003', clienteId: CLIENTE_B, estado: 'recibido', entrega: null,
    direccion: 'Carrera 50 # 12-30, Medellín',
    lineas: [{ nombre: 'Bolsa plástica 30x40', cantidad: 1000, precio: 90 }],
    historial: [{ estado: 'recibido', comentario: 'Pedido recibido' }],
  },
];

async function main() {
  await prisma.pedido.deleteMany();
  for (const p of pedidos) {
    const detalles = p.lineas.map((l) => ({
      productoId: crypto.randomUUID(),
      nombreProducto: l.nombre,
      cantidad: l.cantidad,
      precioUnitario: l.precio,
      subtotal: l.cantidad * l.precio,
    }));
    await prisma.pedido.create({
      data: {
        numeroPedido: p.numero,
        clienteId: p.clienteId,
        estado: p.estado,
        fechaEntregaEstimada: p.entrega ? new Date(p.entrega) : null,
        direccionEntrega: p.direccion,
        total: detalles.reduce((s, d) => s + d.subtotal, 0),
        detalles: { create: detalles },
        historial: { create: p.historial },
      },
    });
  }
  console.log(`Seed listo: ${pedidos.length} pedidos (cliente A: ${CLIENTE_A}, cliente B: ${CLIENTE_B})`);
}

main().finally(() => prisma.$disconnect());
