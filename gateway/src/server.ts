import "dotenv/config";
import { z } from "zod";
import { listen, tokenConfigSchema } from "@mapromet/platform";
import { createGatewayApp } from "./app";
const upstream = z
  .string()
  .url()
  .refine((v) => {
    const u = new URL(v);
    return (
      ["http:", "https:"].includes(u.protocol) &&
      u.pathname === "/" &&
      !u.search &&
      !u.hash &&
      !u.username &&
      !u.password
    );
  })
  .transform((v) => v.replace(/\/$/, ""));
const config = tokenConfigSchema
  .extend({
    AUTH_URL: upstream.default("http://localhost:3001"),
    CUSTOMERS_URL: upstream.default("http://localhost:3002"),
    CATALOG_URL: upstream.default("http://localhost:3003"),
    UPSTREAM_TIMEOUT_MS: z.coerce
      .number()
      .int()
      .min(50)
      .max(30000)
      .default(5000),
  })
  .parse(process.env);
listen(createGatewayApp(config), Number(process.env.PORT ?? 3000));
