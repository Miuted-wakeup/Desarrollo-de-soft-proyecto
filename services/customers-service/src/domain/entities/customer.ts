export type UserRole = "cliente" | "administrador";

export interface AuthenticatedIdentity {
  readonly userId: string;
  readonly role: UserRole;
}

export interface CustomerAddress {
  readonly id: string;
  readonly direccion: string;
  readonly ciudad: string;
  readonly departamento: string | null;
  readonly pais: string;
  readonly esPrincipal: boolean;
}

export interface Customer {
  readonly id: string;
  readonly usuarioId: string;
  readonly razonSocial: string;
  readonly nit: string;
  readonly nombreContacto: string;
  readonly telefono: string | null;
  readonly correoContacto: string | null;
  readonly creadoEn: Date;
  readonly actualizadoEn: Date;
  readonly direcciones: readonly CustomerAddress[];
}

export interface UpdateCustomerProfileInput {
  readonly nombreContacto?: string;
  readonly telefono?: string | null;
  readonly correoContacto?: string | null;
}
