import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { accessToken, HttpError, type TokenConfig } from "@mapromet/platform";
import type { AuthRepository, Session, User } from "./domain";
export const hashToken = (s: string) =>
  createHash("sha256").update(s).digest("hex");
const invalid = () =>
  new HttpError(
    401,
    "INVALID_CREDENTIALS",
    "Credenciales inválidas o cuenta no habilitada",
  );
const invalidRefresh = () =>
  new HttpError(401, "INVALID_REFRESH_TOKEN", "Token de renovación inválido");
export class AuthService {
  constructor(
    private repo: AuthRepository,
    private config: TokenConfig,
    private dummyHash: string,
    private now = () => new Date(),
  ) {}
  private session(userId: string) {
    const token = randomBytes(32).toString("base64url");
    return {
      token,
      row: {
        usuarioId: userId,
        tokenHash: hashToken(token),
        expiraEn: new Date(this.now().getTime() + 7 * 86400000),
      } satisfies Session,
    };
  }
  private response(user: User, refreshToken: string) {
    return {
      accessToken: accessToken(user, this.config),
      refreshToken,
      tokenType: "Bearer",
      expiresIn: this.config.ACCESS_TOKEN_SECONDS,
      user: { id: user.id, role: user.rol },
    };
  }
  async login(email: string, password: string) {
    const user = await this.repo.findByEmail(email);
    const valid = await bcrypt.compare(
      password,
      user?.passwordHash ?? this.dummyHash,
    );
    const now = this.now();
    if (!user) throw invalid();
    if (
      user.estado !== "activa" ||
      (user.bloqueadoHasta && user.bloqueadoHasta > now)
    )
      throw invalid();
    if (!valid) {
      await this.repo.failedLogin(user.id, now);
      throw invalid();
    }
    const session = this.session(user.id);
    if (
      !(await this.repo.createSession(
        user.id,
        user.passwordHash,
        session.row,
        now,
      ))
    )
      throw invalid();
    return this.response(user, session.token);
  }
  async refresh(token: string) {
    const hash = hashToken(token);
    const user = await this.repo.findSessionUser(hash);
    if (!user) throw invalidRefresh();
    const next = this.session(user.id);
    const current = await this.repo.rotate(hash, next.row, this.now());
    if (!current) throw invalidRefresh();
    return this.response(current, next.token);
  }
  async logout(token: string) {
    await this.repo.revoke(hashToken(token));
  }
}
