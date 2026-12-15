import "dotenv/config";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 16) {
  console.error("Define JWT_SECRET (min 16 chars) in .env before generating dev tokens.");
  process.exit(1);
}

const issuer = process.env.JWT_ISSUER ?? "mapromet-auth";
const audience = process.env.JWT_AUDIENCE ?? "mapromet-portal";

const clienteToken = jwt.sign(
  { sub: "11111111-1111-4111-8111-111111111111", role: "cliente" },
  secret,
  { algorithm: "HS256", issuer, audience, expiresIn: "15m" }
);

const adminToken = jwt.sign(
  { sub: "99999999-9999-4999-8999-999999999999", role: "administrador" },
  secret,
  { algorithm: "HS256", issuer, audience, expiresIn: "15m" }
);

console.log("\n=== Development JWTs (HS256, valid 15m, iss/aud ADR-005) ===\n");
console.log("Cliente (acceso a GET /catalog/products):\n" + clienteToken + "\n");
console.log("Administrador (espera 403 en /catalog/products):\n" + adminToken + "\n");
