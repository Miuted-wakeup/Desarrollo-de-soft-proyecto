export abstract class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  protected constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Autenticación requerida o token inválido") {
    super(message, 401, "UNAUTHORIZED");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "No tienes permisos para acceder a este recurso") {
    super(message, 403, "FORBIDDEN");
  }
}

export class CustomerProfileNotFoundError extends AppError {
  constructor() {
    super("Perfil de cliente no encontrado", 404, "CUSTOMER_PROFILE_NOT_FOUND");
  }
}
