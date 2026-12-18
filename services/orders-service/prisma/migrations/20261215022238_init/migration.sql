CREATE SCHEMA IF NOT EXISTS "pedidos";

-- CreateEnum
CREATE TYPE "pedidos"."EstadoPedido" AS ENUM ('recibido', 'en_produccion', 'despachado', 'entregado', 'cancelado');

-- CreateTable
CREATE TABLE "pedidos"."pedidos" (
    "id" UUID NOT NULL,
    "numero_pedido" VARCHAR(20) NOT NULL,
    "cliente_id" UUID NOT NULL,
    "estado" "pedidos"."EstadoPedido" NOT NULL DEFAULT 'recibido',
    "fecha_pedido" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_entrega_estimada" DATE,
    "direccion_entrega" VARCHAR(250),
    "total" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "observaciones" TEXT,
    "actualizado_en" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos"."detalle_pedido" (
    "id" UUID NOT NULL,
    "pedido_id" UUID NOT NULL,
    "producto_id" UUID NOT NULL,
    "nombre_producto" VARCHAR(150) NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "precio_unitario" DECIMAL(14,2) NOT NULL,
    "subtotal" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "detalle_pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos"."historial_estado_pedido" (
    "id" UUID NOT NULL,
    "pedido_id" UUID NOT NULL,
    "estado" "pedidos"."EstadoPedido" NOT NULL,
    "comentario" TEXT,
    "cambiado_por" UUID,
    "cambiado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historial_estado_pedido_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_numero_pedido_key" ON "pedidos"."pedidos"("numero_pedido");

-- CreateIndex
CREATE INDEX "pedidos_cliente_id_fecha_pedido_idx" ON "pedidos"."pedidos"("cliente_id", "fecha_pedido" DESC);

-- CreateIndex
CREATE INDEX "detalle_pedido_pedido_id_idx" ON "pedidos"."detalle_pedido"("pedido_id");

-- CreateIndex
CREATE INDEX "historial_estado_pedido_pedido_id_cambiado_en_idx" ON "pedidos"."historial_estado_pedido"("pedido_id", "cambiado_en");

-- AddForeignKey
ALTER TABLE "pedidos"."detalle_pedido" ADD CONSTRAINT "detalle_pedido_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"."pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos"."historial_estado_pedido" ADD CONSTRAINT "historial_estado_pedido_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"."pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
