-- Catalog Service initial schema (ADR-001, ADR-003, T3T1-64)
-- Dedicated schema "catalogo" without cross-service physical foreign keys.

CREATE SCHEMA IF NOT EXISTS "catalogo";

CREATE TABLE "catalogo"."categorias" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "nombre" VARCHAR(100) NOT NULL,
  "descripcion" TEXT,

  CONSTRAINT "categorias_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "categorias_nombre_key" UNIQUE ("nombre")
);

CREATE TABLE "catalogo"."productos" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "categoria_id" UUID NOT NULL,
  "sku" VARCHAR(40) NOT NULL,
  "nombre" VARCHAR(150) NOT NULL,
  "descripcion" TEXT,
  "material" VARCHAR(60),
  "presentacion" VARCHAR(80),
  "precio_referencia" DECIMAL(12, 2),
  "imagen_url" VARCHAR(255),
  "activo" BOOLEAN NOT NULL DEFAULT TRUE,
  "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  "actualizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),

  CONSTRAINT "productos_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "productos_sku_key" UNIQUE ("sku"),
  CONSTRAINT "productos_precio_referencia_check" CHECK ("precio_referencia" IS NULL OR "precio_referencia" >= 0),
  CONSTRAINT "productos_categoria_id_fkey"
    FOREIGN KEY ("categoria_id") REFERENCES "catalogo"."categorias" ("id")
    ON DELETE RESTRICT
    ON UPDATE CASCADE
);

CREATE INDEX "idx_productos_categoria_id" ON "catalogo"."productos" ("categoria_id");
CREATE INDEX "idx_productos_nombre" ON "catalogo"."productos" ("nombre");
CREATE INDEX "idx_productos_activo_nombre" ON "catalogo"."productos" ("activo", "nombre");
CREATE INDEX "idx_productos_material" ON "catalogo"."productos" ("material");
