CREATE SCHEMA "auth";

CREATE SCHEMA "pedidos";

CREATE SCHEMA "solicitudes";

CREATE SCHEMA "clientes";

CREATE SCHEMA "catalogo";

CREATE TYPE "auth"."rol_usuario" AS ENUM (
  'cliente',
  'administrador'
);

CREATE TYPE "auth"."estado_cuenta" AS ENUM (
  'activa',
  'bloqueada',
  'inactiva'
);

CREATE TYPE "pedidos"."estado_pedido" AS ENUM (
  'recibido',
  'en_produccion',
  'despachado',
  'entregado',
  'cancelado'
);

CREATE TYPE "solicitudes"."tipo_solicitud" AS ENUM (
  'cotizacion',
  'reclamo',
  'soporte',
  'otro'
);

CREATE TYPE "solicitudes"."estado_solicitud" AS ENUM (
  'recibida',
  'en_revision',
  'resuelta',
  'cerrada'
);

CREATE TABLE "auth"."usuarios" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "correo" varchar(150) UNIQUE NOT NULL,
  "password_hash" varchar(255) NOT NULL,
  "rol" auth.rol_usuario NOT NULL DEFAULT 'cliente',
  "estado" auth.estado_cuenta NOT NULL DEFAULT 'activa',
  "intentos_fallidos" int NOT NULL DEFAULT 0,
  "ultimo_acceso" timestamp,
  "creado_en" timestamp NOT NULL DEFAULT (now()),
  "actualizado_en" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "auth"."refresh_tokens" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "usuario_id" uuid NOT NULL,
  "token_hash" varchar(255) UNIQUE NOT NULL,
  "expira_en" timestamp NOT NULL,
  "revocado" boolean NOT NULL DEFAULT false,
  "creado_en" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "pedidos"."pedidos" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "numero_pedido" varchar(20) UNIQUE NOT NULL,
  "cliente_id" uuid NOT NULL,
  "estado" pedidos.estado_pedido NOT NULL DEFAULT 'recibido',
  "fecha_pedido" timestamp NOT NULL DEFAULT (now()),
  "fecha_entrega_estimada" date,
  "direccion_entrega" varchar(250),
  "total" decimal(14,2) NOT NULL DEFAULT 0,
  "observaciones" text,
  "actualizado_en" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "pedidos"."detalle_pedido" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "pedido_id" uuid NOT NULL,
  "producto_id" uuid NOT NULL,
  "nombre_producto" varchar(150) NOT NULL,
  "cantidad" int NOT NULL,
  "precio_unitario" decimal(12,2) NOT NULL,
  "subtotal" decimal(14,2) NOT NULL
);

CREATE TABLE "pedidos"."historial_estado_pedido" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "pedido_id" uuid NOT NULL,
  "estado" pedidos.estado_pedido NOT NULL,
  "comentario" varchar(250),
  "cambiado_por" uuid,
  "cambiado_en" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "solicitudes"."solicitudes" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "cliente_id" uuid NOT NULL,
  "pedido_id" uuid,
  "tipo" solicitudes.tipo_solicitud NOT NULL,
  "asunto" varchar(150) NOT NULL,
  "descripcion" text NOT NULL,
  "estado" solicitudes.estado_solicitud NOT NULL DEFAULT 'recibida',
  "creada_en" timestamp NOT NULL DEFAULT (now()),
  "actualizada_en" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "solicitudes"."respuestas_solicitud" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "solicitud_id" uuid NOT NULL,
  "autor_id" uuid NOT NULL,
  "mensaje" text NOT NULL,
  "creada_en" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "clientes"."clientes" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "usuario_id" uuid UNIQUE NOT NULL,
  "razon_social" varchar(150) NOT NULL,
  "nit" varchar(20) UNIQUE NOT NULL,
  "nombre_contacto" varchar(120) NOT NULL,
  "telefono" varchar(30),
  "correo_contacto" varchar(150),
  "creado_en" timestamp NOT NULL DEFAULT (now()),
  "actualizado_en" timestamp NOT NULL DEFAULT (now())
);

CREATE TABLE "clientes"."direcciones" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "cliente_id" uuid NOT NULL,
  "direccion" varchar(200) NOT NULL,
  "ciudad" varchar(80) NOT NULL,
  "departamento" varchar(80),
  "pais" varchar(60) NOT NULL DEFAULT 'Colombia',
  "es_principal" boolean NOT NULL DEFAULT false
);

CREATE TABLE "catalogo"."categorias" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "nombre" varchar(100) UNIQUE NOT NULL,
  "descripcion" text
);

CREATE TABLE "catalogo"."productos" (
  "id" uuid PRIMARY KEY DEFAULT (gen_random_uuid()),
  "categoria_id" uuid NOT NULL,
  "sku" varchar(40) UNIQUE NOT NULL,
  "nombre" varchar(150) NOT NULL,
  "descripcion" text,
  "material" varchar(60),
  "presentacion" varchar(80),
  "precio_referencia" decimal(12,2),
  "imagen_url" varchar(255),
  "activo" boolean NOT NULL DEFAULT true,
  "creado_en" timestamp NOT NULL DEFAULT (now()),
  "actualizado_en" timestamp NOT NULL DEFAULT (now())
);

CREATE INDEX ON "auth"."refresh_tokens" ("usuario_id");

CREATE INDEX ON "pedidos"."pedidos" ("cliente_id");

CREATE INDEX ON "pedidos"."pedidos" ("estado");

CREATE INDEX ON "pedidos"."detalle_pedido" ("pedido_id");

CREATE INDEX ON "pedidos"."historial_estado_pedido" ("pedido_id");

CREATE INDEX ON "solicitudes"."solicitudes" ("cliente_id");

CREATE INDEX ON "solicitudes"."solicitudes" ("estado");

CREATE INDEX ON "solicitudes"."respuestas_solicitud" ("solicitud_id");

CREATE INDEX ON "clientes"."direcciones" ("cliente_id");

CREATE INDEX ON "catalogo"."productos" ("categoria_id");

CREATE INDEX ON "catalogo"."productos" ("nombre");

COMMENT ON TABLE "auth"."usuarios" IS 'Usuarios del portal (clientes y usuarios internos)';

COMMENT ON COLUMN "auth"."usuarios"."correo" IS 'Credencial de acceso';

COMMENT ON COLUMN "auth"."usuarios"."password_hash" IS 'bcrypt, nunca texto plano';

COMMENT ON TABLE "auth"."refresh_tokens" IS 'Token de renovación del JWT (ADR-004)';

COMMENT ON TABLE "pedidos"."pedidos" IS 'Pedidos realizados por los clientes';

COMMENT ON COLUMN "pedidos"."pedidos"."cliente_id" IS 'Referencia lógica a clientes.clientes; base de la política RLS';

COMMENT ON TABLE "pedidos"."detalle_pedido" IS 'Líneas de cada pedido';

COMMENT ON COLUMN "pedidos"."detalle_pedido"."producto_id" IS 'Referencia lógica a catalogo.productos';

COMMENT ON COLUMN "pedidos"."detalle_pedido"."nombre_producto" IS 'Copia del nombre al momento de comprar';

COMMENT ON TABLE "pedidos"."historial_estado_pedido" IS 'Trazabilidad del estado del pedido (RF-05)';

COMMENT ON COLUMN "pedidos"."historial_estado_pedido"."cambiado_por" IS 'Usuario interno que cambió el estado';

COMMENT ON TABLE "solicitudes"."solicitudes" IS 'Solicitudes de servicio registradas por el cliente';

COMMENT ON COLUMN "solicitudes"."solicitudes"."cliente_id" IS 'Referencia lógica a clientes.clientes';

COMMENT ON COLUMN "solicitudes"."solicitudes"."pedido_id" IS 'Opcional: referencia lógica a pedidos.pedidos';

COMMENT ON TABLE "solicitudes"."respuestas_solicitud" IS 'Respuestas del equipo interno a la solicitud';

COMMENT ON COLUMN "solicitudes"."respuestas_solicitud"."autor_id" IS 'Referencia lógica a auth.usuarios';

COMMENT ON TABLE "clientes"."clientes" IS 'Perfil comercial del cliente';

COMMENT ON COLUMN "clientes"."clientes"."usuario_id" IS 'Referencia lógica a auth.usuarios';

COMMENT ON TABLE "clientes"."direcciones" IS 'Direcciones de entrega o facturación del cliente';

COMMENT ON TABLE "catalogo"."categorias" IS 'Ej.: envases, tapas, bolsas, tuberías';

COMMENT ON TABLE "catalogo"."productos" IS 'Productos plásticos disponibles en el catálogo';

COMMENT ON COLUMN "catalogo"."productos"."material" IS 'Ej.: PET, PEAD, PP';

ALTER TABLE "auth"."refresh_tokens" ADD FOREIGN KEY ("usuario_id") REFERENCES "auth"."usuarios" ("id") ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "clientes"."direcciones" ADD FOREIGN KEY ("cliente_id") REFERENCES "clientes"."clientes" ("id") ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "catalogo"."productos" ADD FOREIGN KEY ("categoria_id") REFERENCES "catalogo"."categorias" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "pedidos"."detalle_pedido" ADD FOREIGN KEY ("pedido_id") REFERENCES "pedidos"."pedidos" ("id") ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "pedidos"."historial_estado_pedido" ADD FOREIGN KEY ("pedido_id") REFERENCES "pedidos"."pedidos" ("id") ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "solicitudes"."respuestas_solicitud" ADD FOREIGN KEY ("solicitud_id") REFERENCES "solicitudes"."solicitudes" ("id") ON DELETE CASCADE DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "auth"."usuarios" ADD FOREIGN KEY ("id") REFERENCES "clientes"."clientes" ("usuario_id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "pedidos"."pedidos" ADD FOREIGN KEY ("cliente_id") REFERENCES "clientes"."clientes" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "pedidos"."detalle_pedido" ADD FOREIGN KEY ("producto_id") REFERENCES "catalogo"."productos" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "solicitudes"."solicitudes" ADD FOREIGN KEY ("cliente_id") REFERENCES "clientes"."clientes" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "solicitudes"."solicitudes" ADD FOREIGN KEY ("pedido_id") REFERENCES "pedidos"."pedidos" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "solicitudes"."respuestas_solicitud" ADD FOREIGN KEY ("autor_id") REFERENCES "auth"."usuarios" ("id") DEFERRABLE INITIALLY IMMEDIATE;
