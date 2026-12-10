import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { tokenConfigSchema } from "@mapromet/platform";
import type {
  AuthRepository,
  User,
  Session,
} from "../services/auth-service/src/domain";

export const config = tokenConfigSchema.parse({
  JWT_SECRET: "test-only-secret-not-for-deployment-123456789",
});
export const password = "Mapromet-test-password";
export class MemoryRepository implements AuthRepository {
  users = new Map<string, User>();
  sessions = new Map<string, Session & { revocado: boolean }>();
  async addUser(overrides: Partial<User> = {}) {
    const user: User = {
      id: randomUUID(),
      correo: "cliente.a@example.test",
      passwordHash: await bcrypt.hash(password, 4),
      rol: "cliente",
      estado: "activa",
      intentosFallidos: 0,
      bloqueadoHasta: null,
      ...overrides,
    };
    this.users.set(user.id, user);
    return user;
  }
  async findByEmail(email: string) {
    return [...this.users.values()].find((u) => u.correo === email) ?? null;
  }
  async failedLogin(id: string, now: Date) {
    const user = this.users.get(id)!;
    if (user.bloqueadoHasta && user.bloqueadoHasta <= now)
      user.intentosFallidos = 0;
    user.intentosFallidos++;
    if (user.intentosFallidos >= 5)
      user.bloqueadoHasta = new Date(+now + 900000);
  }
  async createSession(id: string, hash: string, session: Session, now: Date) {
    const user = this.users.get(id)!;
    if (
      user.passwordHash !== hash ||
      user.estado !== "activa" ||
      (user.bloqueadoHasta && user.bloqueadoHasta > now)
    )
      return false;
    user.intentosFallidos = 0;
    user.bloqueadoHasta = null;
    this.sessions.set(session.tokenHash, { ...session, revocado: false });
    return true;
  }
  async findSessionUser(hash: string) {
    const row = this.sessions.get(hash);
    return row ? (this.users.get(row.usuarioId) ?? null) : null;
  }
  async rotate(hash: string, next: Session, now: Date) {
    const row = this.sessions.get(hash),
      user = row && this.users.get(row.usuarioId);
    if (
      !row ||
      row.revocado ||
      row.expiraEn <= now ||
      !user ||
      user.estado !== "activa" ||
      (user.bloqueadoHasta && user.bloqueadoHasta > now)
    )
      return null;
    row.revocado = true;
    this.sessions.set(next.tokenHash, { ...next, revocado: false });
    return user;
  }
  async revoke(hash: string) {
    const row = this.sessions.get(hash);
    if (row) row.revocado = true;
  }
  async ready() {}
}
