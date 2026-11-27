import "dotenv/config";
import jwt from "jsonwebtoken";
import { SEED_USERS } from "../prisma/seed";

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 16) {
  console.error("Define JWT_SECRET (min 16 chars) in .env before generating dev tokens.");
  process.exit(1);
}

const tokens = {
  clienteA: jwt.sign({ sub: SEED_USERS.clienteA, role: "cliente" }, secret, {
    algorithm: "HS256",
    expiresIn: "2h",
  }),
  clienteB: jwt.sign({ sub: SEED_USERS.clienteB, role: "cliente" }, secret, {
    algorithm: "HS256",
    expiresIn: "2h",
  }),
  admin: jwt.sign({ sub: SEED_USERS.admin, role: "administrador" }, secret, {
    algorithm: "HS256",
    expiresIn: "2h",
  }),
};

console.log("\n=== Development JWTs (HS256, valid 2h) ===\n");
console.log("Cliente A (Envases Industriales del Valle):\n" + tokens.clienteA + "\n");
console.log("Cliente B (Distribuidora Plástica Pacífico):\n" + tokens.clienteB + "\n");
console.log("Administrador (espera 403 en /customers/me):\n" + tokens.admin + "\n");
