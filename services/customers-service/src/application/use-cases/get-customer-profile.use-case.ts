import { CustomerProfileNotFoundError } from "../../domain/errors/domain-errors";
import type { CustomerRepository } from "../../domain/repositories/customer-repository";
import { toCustomerProfileDto, type CustomerProfileDto } from "../dtos/customer-profile.dto";

/**
 * QRY-CLI-01 — GetCustomerProfile (RF-02, JS-02, RNF-07).
 * Resolves the profile strictly from the authenticated user's identity (`usuarioId`).
 */
export class GetCustomerProfileUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(authenticatedUsuarioId: string): Promise<CustomerProfileDto> {
    const customer = await this.customerRepository.findByUsuarioId(authenticatedUsuarioId);

    if (!customer || customer.usuarioId !== authenticatedUsuarioId) {
      throw new CustomerProfileNotFoundError();
    }

    return toCustomerProfileDto(customer);
  }
}
