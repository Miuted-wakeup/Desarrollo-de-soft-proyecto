import { z } from "zod";
import type { UpdateCustomerProfileInput } from "../../domain/entities/customer";
import { CustomerProfileNotFoundError, ValidationError } from "../../domain/errors/domain-errors";
import type { CustomerRepository } from "../../domain/repositories/customer-repository";
import { toCustomerProfileDto, type CustomerProfileDto } from "../dtos/customer-profile.dto";

const updateProfileBodySchema = z
  .object({
    nombreContacto: z
      .string()
      .trim()
      .min(2, "nombreContacto debe tener al menos 2 caracteres")
      .max(120, "nombreContacto no puede exceder 120 caracteres")
      .optional(),
    telefono: z
      .union([
        z
          .string()
          .trim()
          .min(5, "telefono debe tener al menos 5 caracteres")
          .max(30, "telefono no puede exceder 30 caracteres"),
        z.null(),
      ])
      .optional(),
    correoContacto: z
      .union([
        z
          .string()
          .trim()
          .email("correoContacto debe ser un correo válido")
          .max(150, "correoContacto no puede exceder 150 caracteres"),
        z.null(),
      ])
      .optional(),
  })
  .strict();

/**
 * ACT-CLI-01 — UpdateCustomerProfile (JS-03, T3T1-146, RNF-07).
 * Allows an authenticated customer to update ONLY permitted contact fields
 * of their own profile. Identity and commercial identifiers cannot be altered.
 */
export class UpdateCustomerProfileUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(authenticatedUsuarioId: string, rawInput: unknown): Promise<CustomerProfileDto> {
    const parsed = updateProfileBodySchema.safeParse(rawInput);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new ValidationError(firstIssue?.message ?? "Datos de perfil inválidos");
    }

    const updateData: UpdateCustomerProfileInput = {
      ...(parsed.data.nombreContacto !== undefined
        ? { nombreContacto: parsed.data.nombreContacto }
        : {}),
      ...(parsed.data.telefono !== undefined ? { telefono: parsed.data.telefono } : {}),
      ...(parsed.data.correoContacto !== undefined
        ? { correoContacto: parsed.data.correoContacto }
        : {}),
    };

    if (Object.keys(updateData).length === 0) {
      throw new ValidationError(
        "Debes enviar al menos un campo permitido para actualizar (nombreContacto, telefono o correoContacto)"
      );
    }

    if (!this.customerRepository.updateByUsuarioId) {
      throw new Error("CustomerRepository.updateByUsuarioId no está implementado");
    }

    const updated = await this.customerRepository.updateByUsuarioId(
      authenticatedUsuarioId,
      updateData
    );

    if (!updated || updated.usuarioId !== authenticatedUsuarioId) {
      throw new CustomerProfileNotFoundError();
    }

    return toCustomerProfileDto(updated);
  }
}
