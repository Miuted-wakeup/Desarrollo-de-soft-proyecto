import type { Customer, CustomerAddress } from "../../domain/entities/customer";

export interface CustomerAddressDto {
  readonly id: string;
  readonly direccion: string;
  readonly ciudad: string;
  readonly departamento: string | null;
  readonly pais: string;
  readonly esPrincipal: boolean;
}

export interface CustomerProfileDto {
  readonly id: string;
  readonly usuarioId: string;
  readonly razonSocial: string;
  readonly nit: string;
  readonly nombreContacto: string;
  readonly telefono: string | null;
  readonly correoContacto: string | null;
  readonly creadoEn: string;
  readonly actualizadoEn: string;
  readonly direcciones: readonly CustomerAddressDto[];
}

function toAddressDto(address: CustomerAddress): CustomerAddressDto {
  return {
    id: address.id,
    direccion: address.direccion,
    ciudad: address.ciudad,
    departamento: address.departamento,
    pais: address.pais,
    esPrincipal: address.esPrincipal,
  };
}

/**
 * Explicit allowlist projection for QRY-CLI-01 (GetCustomerProfile).
 * Prevents any accidental leakage of credentials, hashes, or tokens (RF-02, RNF-07).
 */
export function toCustomerProfileDto(customer: Customer): CustomerProfileDto {
  return {
    id: customer.id,
    usuarioId: customer.usuarioId,
    razonSocial: customer.razonSocial,
    nit: customer.nit,
    nombreContacto: customer.nombreContacto,
    telefono: customer.telefono,
    correoContacto: customer.correoContacto,
    creadoEn: customer.creadoEn.toISOString(),
    actualizadoEn: customer.actualizadoEn.toISOString(),
    direcciones: customer.direcciones.map(toAddressDto),
  };
}
