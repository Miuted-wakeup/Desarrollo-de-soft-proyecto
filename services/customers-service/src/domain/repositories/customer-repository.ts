import type { Customer, UpdateCustomerProfileInput } from "../entities/customer";

export interface CustomerRepository {
  findByUsuarioId(usuarioId: string): Promise<Customer | null>;
  updateByUsuarioId?(usuarioId: string, data: UpdateCustomerProfileInput): Promise<Customer | null>;
}
