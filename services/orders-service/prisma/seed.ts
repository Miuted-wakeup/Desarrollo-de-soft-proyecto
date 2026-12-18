import { PrismaClient, EstadoPedido } from "../generated/client";

const prisma = new PrismaClient();

export const CLIENTE_A = "3f804fc0-50c1-4d15-8d4a-218ddc30d50a";
export const CLIENTE_B = "311f0453-6160-404f-8e56-5268d93a4721";

type Seed = {
  numero: string;
  clienteId: string;
  estado: EstadoPedido;
  entrega: string | null;
  direccion: string;
  lineas: {
    nombre: string;
    productoId: string;
    cantidad: number;
    precio: number;
  }[];
  historial: { estado: EstadoPedido; comentario: string }[];
};

const pedidos: Seed[] = [
  {
    numero: "PED-2026-0001",
    clienteId: CLIENTE_A,
    estado: "en_produccion",
    entrega: "2026-12-20",
    direccion: "Calle 10 # 5-20, Cali",
    lineas: [
      {
        nombre: "Botella PET Cristal 500 ml",
        productoId: "d1111111-1111-4111-8111-111111111101",
        cantidad: 100,
        precio: 85000,
      },
    ],
    historial: [
      { estado: "recibido", comentario: "Pedido recibido" },
      { estado: "en_produccion", comentario: "Entró a producción" },
    ],
  },
  {
    numero: "PED-2026-0002",
    clienteId: CLIENTE_A,
    estado: "entregado",
    entrega: "2026-11-10",
    direccion: "Calle 10 # 5-20, Cali",
    lineas: [
      {
        nombre: "Tapa Rosca Seguridad 28 mm",
        productoId: "d1111111-1111-4111-8111-111111111104",
        cantidad: 500,
        precio: 42000,
      },
      {
        nombre: "Garrafa Industrial PEAD 4 Litros",
        productoId: "d1111111-1111-4111-8111-111111111103",
        cantidad: 200,
        precio: 118000,
      },
    ],
    historial: [
      { estado: "recibido", comentario: "Pedido recibido" },
      { estado: "despachado", comentario: "Despachado" },
      { estado: "entregado", comentario: "Entregado al cliente" },
    ],
  },
  {
    numero: "PED-2026-0003",
    clienteId: CLIENTE_B,
    estado: "recibido",
    entrega: null,
    direccion: "Carrera 50 # 12-30, Medellín",
    lineas: [
      {
        nombre: "Bolsa Industrial PEBD 60x90 cm Calibre 4",
        productoId: "d1111111-1111-4111-8111-111111111106",
        cantidad: 1000,
        precio: 63500,
      },
    ],
    historial: [{ estado: "recibido", comentario: "Pedido recibido" }],
  },
];

async function main() {
  let creados = 0;
  let existentes = 0;

  for (const p of pedidos) {
    const pedidoExistente = await prisma.pedido.findUnique({
      where: { numeroPedido: p.numero },
    });

    if (pedidoExistente) {
      existentes++;
      continue;
    }

    const detalles = p.lineas.map((l) => ({
      productoId: l.productoId,
      nombreProducto: l.nombre,
      cantidad: l.cantidad,
      precioUnitario: l.precio,
      subtotal: l.cantidad * l.precio,
    }));

    await prisma.pedido.upsert({
      where: { numeroPedido: p.numero },
      update: {},
      create: {
        numeroPedido: p.numero,
        clienteId: p.clienteId,
        estado: p.estado,
        fechaEntregaEstimada: p.entrega
          ? new Date(`${p.entrega}T00:00:00.000Z`)
          : null,
        direccionEntrega: p.direccion,
        total: detalles.reduce((s, d) => s + d.subtotal, 0),
        detalles: { create: detalles },
        historial: { create: p.historial },
      },
    });

    creados++;
  }

  console.log("Resultado del seed de pedidos:", {
    esperados: pedidos.length,
    creados,
    existentesSinModificar: existentes,
  });
}

main()
  .catch((error) => {
    console.error("Error ejecutando seed de pedidos:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
