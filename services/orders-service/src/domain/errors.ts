export class AppError extends Error {
  constructor(public readonly statusCode: number, public readonly code: string, message: string) {
    super(message);
  }
}
export class UnauthorizedError extends AppError {
  constructor() { super(401, 'NO_AUTORIZADO', 'Token ausente o inválido'); }
}
export class ForbiddenError extends AppError {
  constructor() { super(403, 'PROHIBIDO', 'El token no está asociado a un cliente'); }
}
// Misma respuesta para pedido ajeno, inexistente o con id inválido: no revela información.
export class OrderNotFoundError extends AppError {
  constructor() { super(404, 'PEDIDO_NO_ENCONTRADO', 'Pedido no encontrado'); }
}
