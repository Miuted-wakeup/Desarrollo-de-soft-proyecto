export type UserRole = "cliente" | "administrador";

export interface AuthenticatedIdentity {
  readonly userId: string;
  readonly role: UserRole;
}

export const REQUEST_TYPES = ["cotizacion", "reclamo", "soporte", "otro"] as const;
export const REQUEST_STATUSES = ["recibida", "en_revision", "resuelta", "cerrada"] as const;

export type RequestType = (typeof REQUEST_TYPES)[number];
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export interface NewRequest {
  readonly tipo: RequestType;
  readonly asunto: string;
  readonly descripcion: string;
  readonly pedidoId?: string;
}

export interface CustomerRequest {
  readonly id: string;
  readonly tipo: RequestType;
  readonly asunto: string;
  readonly descripcion: string;
  readonly pedidoId: string | null;
  readonly estado: RequestStatus;
  readonly creadaEn: Date;
  readonly actualizadaEn: Date;
}

export interface RequestDetail extends CustomerRequest {
  readonly respuestas: ReadonlyArray<{ id: string; mensaje: string; creadaEn: Date }>;
}

export interface RequestFilters {
  readonly tipo?: RequestType;
  readonly estado?: RequestStatus;
}

/** Toda operación recibe el dueño: así no se puede leer lo de otro cliente (RNF-07). */
export interface RequestRepository {
  create(usuarioId: string, data: NewRequest): Promise<CustomerRequest>;
  list(usuarioId: string, filters: RequestFilters): Promise<CustomerRequest[]>;
  findById(usuarioId: string, id: string): Promise<RequestDetail | null>;
}
