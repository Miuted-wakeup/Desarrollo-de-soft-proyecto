import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  PORT: z.coerce.number().default(3005),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z
    .string()
    .min(16, "JWT_SECRET debe tener al menos 16 caracteres"),
  JWT_ISSUER: z
    .string()
    .optional()
    .transform((v) => v || undefined),
  JWT_AUDIENCE: z
    .string()
    .optional()
    .transform((v) => v || undefined),
  CUSTOMERS_URL: z.string().url().default("http://localhost:3002"),
});

export const loadEnv = (source: NodeJS.ProcessEnv = process.env) =>
  schema.parse(source);
export type Env = ReturnType<typeof loadEnv>;
