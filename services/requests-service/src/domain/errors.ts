export abstract class AppError extends Error {
  protected constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string
  ) {
    super(message);
    this.name = new.target.name;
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
  constructor(message = "Datos de entrada inválidos") {
    super(message, 400, "VALIDATION_ERROR");
  }
}

export class RequestNotFoundError extends AppError {
  constructor() {
    super("Solicitud no encontrada", 404, "REQUEST_NOT_FOUND");
  }
}
