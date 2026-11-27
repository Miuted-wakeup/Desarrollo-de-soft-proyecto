-- Customers Service initial schema (ADR-001, ADR-003)
-- Note: usuario_id is a logical UUID reference to Auth Service (no cross-service physical FK).

CREATE SCHEMA IF NOT EXISTS "clientes";

CREATE TABLE "clientes"."clientes" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "usuario_id" UUID NOT NULL,
  "razon_social" VARCHAR(150) NOT NULL,
  "nit" VARCHAR(20) NOT NULL,
  "nombre_contacto" VARCHAR(120) NOT NULL,
  "telefono" VARCHAR(30),
  "correo_contacto" VARCHAR(150),
  "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  "actualizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),

  CONSTRAINT "clientes_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "clientes_usuario_id_key" UNIQUE ("usuario_id"),
  CONSTRAINT "clientes_nit_key" UNIQUE ("nit")
);

CREATE TABLE "clientes"."direcciones" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "cliente_id" UUID NOT NULL,
  "direccion" VARCHAR(200) NOT NULL,
  "ciudad" VARCHAR(80) NOT NULL,
  "departamento" VARCHAR(80),
  "pais" VARCHAR(60) NOT NULL DEFAULT 'Colombia',
  "es_principal" BOOLEAN NOT NULL DEFAULT FALSE,

  CONSTRAINT "direcciones_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "direcciones_cliente_id_fkey"
    FOREIGN KEY ("cliente_id") REFERENCES "clientes"."clientes" ("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE INDEX "idx_direcciones_cliente_id" ON "clientes"."direcciones" ("cliente_id");

-- Guarantee at most one primary address per customer
CREATE UNIQUE INDEX "uq_direcciones_principal_por_cliente"
  ON "clientes"."direcciones" ("cliente_id")
  WHERE "es_principal" = TRUE;
