// Genera un JWT de prueba:  npm run token -- <cliente_id> [usuario_id]
import "dotenv/config";
import jwt from "jsonwebtoken";

const clienteId = process.argv[2] ?? "11111111-1111-4111-8111-111111111111";
const usuarioId = process.argv[3] ?? "99999999-9999-4999-8999-999999999999";
const secret = process.env.JWT_SECRET;
if (!secret) throw new Error("Define JWT_SECRET en .env");

console.log(
  jwt.sign({ sub: usuarioId, role: "cliente", cliente_id: clienteId }, secret, {
    algorithm: "HS256",
    expiresIn: "2h",
  }),
);
