import type { Customer } from "../entities/customer";

export interface CustomerRepository {
  findByUsuarioId(usuarioId: string): Promise<Customer | null>;
}
