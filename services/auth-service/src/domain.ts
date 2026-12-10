export interface User {
  id: string;
  correo: string;
  passwordHash: string;
  rol: "cliente" | "administrador";
  estado: "activa" | "inactiva" | "bloqueada";
  intentosFallidos: number;
  bloqueadoHasta: Date | null;
}
export interface Session {
  usuarioId: string;
  tokenHash: string;
  expiraEn: Date;
}
export interface AuthRepository {
  findByEmail(email: string): Promise<User | null>;
  failedLogin(id: string, now: Date): Promise<void>;
  createSession(
    userId: string,
    passwordHash: string,
    session: Session,
    now: Date,
  ): Promise<boolean>;
  rotate(oldHash: string, next: Session, now: Date): Promise<User | null>;
  findSessionUser(hash: string): Promise<User | null>;
  revoke(hash: string): Promise<void>;
  ready(): Promise<void>;
}
