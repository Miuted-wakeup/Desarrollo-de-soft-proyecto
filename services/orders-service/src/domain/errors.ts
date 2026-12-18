export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class UnauthorizedError extends AppError {
  constructor() {
    super(401, "NO_AUTORIZADO", "Token ausente o inválido");
  }
}

export class ForbiddenError extends AppError {
  constructor() {
    super(403, "PROHIBIDO", "El token no está asociado a un cliente");
  }
}

export class CustomerProfileNotFoundError extends AppError {
  constructor() {
    super(
      403,
      "PERFIL_CLIENTE_NO_ENCONTRADO",
      "No existe un perfil de cliente asociado al usuario",
    );
  }
}

export class CustomersUnavailableError extends AppError {
  constructor() {
    super(
      503,
      "CUSTOMERS_NO_DISPONIBLE",
      "El servicio de clientes no está disponible",
    );
  }
}

export class InvalidCustomersResponseError extends AppError {
  constructor() {
    super(
      502,
      "RESPUESTA_CUSTOMERS_INVALIDA",
      "El servicio de clientes devolvió una respuesta inválida",
    );
  }
}

export class OrderNotFoundError extends AppError {
  constructor() {
    super(404, "PEDIDO_NO_ENCONTRADO", "Pedido no encontrado");
  }
}
