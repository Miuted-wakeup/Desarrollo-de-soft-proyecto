import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3003),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    AUTH_MODE: z.enum(["jwt", "gateway-headers"]).default("jwt"),
    JWT_SECRET: z.string().optional(),
    JWT_ISSUER: z.string().trim().min(1).optional(),
    JWT_AUDIENCE: z.string().trim().min(1).optional(),
    GATEWAY_INTERNAL_SECRET: z.string().optional(),
    READINESS_CACHE_MS: z.coerce.number().int().min(0).default(10000),
  })
  .superRefine((data, ctx) => {
    if (data.AUTH_MODE === "jwt" && (!data.JWT_SECRET || data.JWT_SECRET.length < 16)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["JWT_SECRET"],
        message: "JWT_SECRET (min 16 chars) is required when AUTH_MODE=jwt",
      });
    }
    if (
      data.AUTH_MODE === "gateway-headers" &&
      (!data.GATEWAY_INTERNAL_SECRET || data.GATEWAY_INTERNAL_SECRET.length < 16)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["GATEWAY_INTERNAL_SECRET"],
        message:
          "GATEWAY_INTERNAL_SECRET (min 16 chars) is required when AUTH_MODE=gateway-headers",
      });
    }
  });

export type AppConfig = z.infer<typeof envSchema>;

export function loadConfig(rawEnv: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return parsed.data;
}
