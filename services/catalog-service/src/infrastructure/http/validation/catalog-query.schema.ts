import { z } from "zod";
import type { CatalogQueryFilters } from "../../../domain/entities/product";
import { ValidationError } from "../../../domain/errors/domain-errors";

const strictStringParam = z.string().trim().min(1, "El parámetro no puede estar vacío");

const strictIntegerParam = (name: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${name} debe ser un entero positivo`)
    .transform((val) => Number(val))
    .refine((val) => Number.isSafeInteger(val) && val >= min && val <= max, {
      message: `${name} debe estar entre ${min} y ${max}`,
    });

const strictNonNegativeNumberParam = (name: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, `${name} debe ser un número mayor o igual a 0`)
    .transform((val) => Number(val))
    .refine((val) => Number.isFinite(val) && val >= 0, {
      message: `${name} debe ser mayor o igual a 0`,
    });

const catalogQuerySchema = z
  .object({
    search: strictStringParam.max(100, "search no puede exceder 100 caracteres").optional(),
    categoriaId: z.string().trim().uuid("categoriaId debe ser un UUID válido").optional(),
    categoria: strictStringParam.max(100, "categoria no puede exceder 100 caracteres").optional(),
    material: strictStringParam.max(60, "material no puede exceder 60 caracteres").optional(),
    precioMin: strictNonNegativeNumberParam("precioMin").optional(),
    precioMax: strictNonNegativeNumberParam("precioMax").optional(),
    sortBy: z.enum(["nombre", "precioReferencia", "creadoEn"]).default("nombre"),
    sortOrder: z.enum(["asc", "desc"]).default("asc"),
    page: strictIntegerParam("page", 1, 10000).default("1"),
    limit: strictIntegerParam("limit", 1, 100).default("20"),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.precioMin !== undefined &&
      data.precioMax !== undefined &&
      data.precioMin > data.precioMax
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["precioMin"],
        message: "precioMin no puede ser mayor que precioMax",
      });
    }
  });

const uuidParamSchema = z.string().uuid("El identificador del producto debe ser un UUID válido");

export function parseCatalogQuery(rawQuery: Record<string, unknown>): CatalogQueryFilters {
  for (const [key, value] of Object.entries(rawQuery)) {
    if (Array.isArray(value)) {
      throw new ValidationError(`El parámetro '${key}' no puede repetirse`);
    }
  }

  const parsed = catalogQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new ValidationError(firstIssue?.message ?? "Parámetros de consulta inválidos");
  }

  return parsed.data;
}

export function parseProductIdParam(rawId: unknown): string {
  const parsed = uuidParamSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Identificador de producto inválido"
    );
  }
  return parsed.data;
}
