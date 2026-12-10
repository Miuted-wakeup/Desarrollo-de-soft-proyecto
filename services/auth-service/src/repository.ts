import { PrismaClient } from "../generated/client";
import type { AuthRepository, Session } from "./domain";
export class PrismaAuthRepository implements AuthRepository {
  constructor(readonly db: PrismaClient) {}
  findByEmail(correo: string) {
    return this.db.usuario.findUnique({ where: { correo } });
  }
  async ready() {
    await this.db.$queryRaw`SELECT 1`;
  }
  async failedLogin(id: string, now: Date) {
    // PostgreSQL locks the row; concurrent failures cannot bypass the threshold.
    await this.db
      .$executeRaw`UPDATE usuarios SET intentos_fallidos = CASE WHEN bloqueado_hasta <= ${now} THEN 1 ELSE intentos_fallidos + 1 END,
   bloqueado_hasta = CASE WHEN (CASE WHEN bloqueado_hasta <= ${now} THEN 1 ELSE intentos_fallidos + 1 END) >= 5 THEN ${new Date(now.getTime() + 15 * 60000)} ELSE NULL END,
   actualizado_en = ${now} WHERE id = ${id}::uuid AND estado = 'activa' AND (bloqueado_hasta IS NULL OR bloqueado_hasta <= ${now})`;
  }
  async createSession(
    id: string,
    passwordHash: string,
    session: Session,
    now: Date,
  ) {
    return this.db.$transaction(async (tx) => {
      const allowed = await tx.usuario.updateMany({
        where: {
          id,
          passwordHash,
          estado: "activa",
          OR: [{ bloqueadoHasta: null }, { bloqueadoHasta: { lte: now } }],
        },
        data: { intentosFallidos: 0, bloqueadoHasta: null, ultimoAcceso: now },
      });
      if (allowed.count !== 1) return false;
      await tx.refreshToken.create({ data: session });
      return true;
    });
  }
  async findSessionUser(tokenHash: string) {
    const row = await this.db.refreshToken.findUnique({
      where: { tokenHash },
      include: { usuario: true },
    });
    return row?.usuario ?? null;
  }
  async rotate(oldHash: string, next: Session, now: Date) {
    return this.db.$transaction(async (tx) => {
      const row = await tx.refreshToken.findUnique({
        where: { tokenHash: oldHash },
        include: { usuario: true },
      });
      if (
        !row ||
        row.usuario.estado !== "activa" ||
        (row.usuario.bloqueadoHasta && row.usuario.bloqueadoHasta > now)
      )
        return null;
      const claimed = await tx.refreshToken.updateMany({
        where: { tokenHash: oldHash, revocado: false, expiraEn: { gt: now } },
        data: { revocado: true },
      });
      if (claimed.count !== 1) return null;
      await tx.refreshToken.create({
        data: { ...next, usuarioId: row.usuarioId },
      });
      return row.usuario;
    });
  }
  async revoke(tokenHash: string) {
    await this.db.refreshToken.updateMany({
      where: { tokenHash },
      data: { revocado: true },
    });
  }
}
