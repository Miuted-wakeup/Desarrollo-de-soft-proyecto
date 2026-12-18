CREATE SCHEMA IF NOT EXISTS "solicitudes";
SET search_path TO "solicitudes";

CREATE TYPE "tipo_solicitud" AS ENUM ('cotizacion', 'reclamo', 'soporte', 'otro');
CREATE TYPE "estado_solicitud" AS ENUM ('recibida', 'en_revision', 'resuelta', 'cerrada');

CREATE TABLE "solicitudes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "usuario_id" uuid NOT NULL,
  "pedido_id" uuid,
  "tipo" "tipo_solicitud" NOT NULL,
  "asunto" varchar(150) NOT NULL,
  "descripcion" text NOT NULL,
  "estado" "estado_solicitud" NOT NULL DEFAULT 'recibida',
  "creada_en" timestamp(6) NOT NULL DEFAULT now(),
  "actualizada_en" timestamp(6) NOT NULL DEFAULT now()
);

CREATE TABLE "respuestas_solicitud" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "solicitud_id" uuid NOT NULL REFERENCES "solicitudes"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "autor_id" uuid NOT NULL,
  "mensaje" text NOT NULL,
  "creada_en" timestamp(6) NOT NULL DEFAULT now()
);

CREATE INDEX "solicitudes_usuario_id_creada_en_idx" ON "solicitudes"("usuario_id", "creada_en");
CREATE INDEX "respuestas_solicitud_solicitud_id_idx" ON "respuestas_solicitud"("solicitud_id");
