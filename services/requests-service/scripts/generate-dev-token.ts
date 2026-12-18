import "dotenv/config";
import jwt from "jsonwebtoken";
const SEED_USERS = {
  clienteA: "11111111-1111-4111-8111-111111111111",
  clienteB: "22222222-2222-4222-8222-222222222222",
  admin: "99999999-9999-4999-8999-999999999999",
};

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 16) {
  console.error("Define JWT_SECRET (min 16 chars) in .env before generating dev tokens.");
  process.exit(1);
}

const issuer = process.env.JWT_ISSUER ?? "mapromet-auth";
const audience = process.env.JWT_AUDIENCE ?? "mapromet-portal";

const tokens = {
  clienteA: jwt.sign({ sub: SEED_USERS.clienteA, role: "cliente" }, secret, {
    algorithm: "HS256",
    issuer,
    audience,
    expiresIn: "15m",
  }),
  clienteB: jwt.sign({ sub: SEED_USERS.clienteB, role: "cliente" }, secret, {
    algorithm: "HS256",
    issuer,
    audience,
    expiresIn: "15m",
  }),
  admin: jwt.sign({ sub: SEED_USERS.admin, role: "administrador" }, secret, {
    algorithm: "HS256",
    issuer,
    audience,
    expiresIn: "15m",
  }),
};

console.log("\n=== Development JWTs (HS256, valid 15m, iss/aud ADR-005) ===\n");
console.log("Cliente A (Envases Industriales del Valle):\n" + tokens.clienteA + "\n");
console.log("Cliente B (Distribuidora Plástica Pacífico):\n" + tokens.clienteB + "\n");
console.log("Administrador (espera 403 en /customers/me):\n" + tokens.admin + "\n");
