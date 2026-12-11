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

export class ValidationError extends AppError {
  constructor(message = "Parámetros de consulta inválidos") {
    super(message, 400, "VALIDATION_ERROR");
  }
}

export class InvalidBodyError extends AppError {
  constructor(message = "Cuerpo JSON inválido", statusCode = 400) {
    super(message, statusCode, "INVALID_BODY");
  }
}

export class ProductNotFoundError extends AppError {
  constructor() {
    super("Producto no encontrado o no disponible", 404, "PRODUCT_NOT_FOUND");
  }
}
