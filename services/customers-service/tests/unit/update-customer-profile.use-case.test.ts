import { describe, expect, it, vi } from "vitest";
import { UpdateCustomerProfileUseCase } from "../../src/application/use-cases/update-customer-profile.use-case";
import type { Customer, UpdateCustomerProfileInput } from "../../src/domain/entities/customer";
import {
  CustomerProfileNotFoundError,
  ValidationError,
} from "../../src/domain/errors/domain-errors";
import type { CustomerRepository } from "../../src/domain/repositories/customer-repository";

const USER_A_ID = "11111111-1111-4111-8111-111111111111";
const USER_B_ID = "22222222-2222-4222-8222-222222222222";

function makeCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    usuarioId: USER_A_ID,
    razonSocial: "Envases Industriales del Valle S.A.S.",
    nit: "900123456-7",
    nombreContacto: "Laura Gómez",
    telefono: "+57 310 555 0101",
    correoContacto: "compras@envasesvalle.com",
    creadoEn: new Date("2026-11-01T10:00:00.000Z"),
    actualizadoEn: new Date("2026-11-12T15:30:00.000Z"),
    direcciones: [],
    ...overrides,
  };
}

describe("UpdateCustomerProfileUseCase (ACT-CLI-01 / JS-03 / T3T1-146)", () => {
  it("updates permitted contact fields and trims string values", async () => {
    const updateByUsuarioId = vi.fn(async (usuarioId: string, data: UpdateCustomerProfileInput) =>
      makeCustomer({
        usuarioId,
        nombreContacto: data.nombreContacto ?? "Laura Gómez",
        telefono: data.telefono === undefined ? "+57 310 555 0101" : data.telefono,
        correoContacto:
          data.correoContacto === undefined ? "compras@envasesvalle.com" : data.correoContacto,
      })
    );

    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn(),
      updateByUsuarioId,
    };

    const useCase = new UpdateCustomerProfileUseCase(repo);
    const result = await useCase.execute(USER_A_ID, {
      nombreContacto: "  Laura M. Gómez  ",
      telefono: null,
      correoContacto: "  contacto@envasesvalle.com  ",
    });

    expect(updateByUsuarioId).toHaveBeenCalledWith(USER_A_ID, {
      nombreContacto: "Laura M. Gómez",
      telefono: null,
      correoContacto: "contacto@envasesvalle.com",
    });
    expect(result.nombreContacto).toBe("Laura M. Gómez");
    expect(result.telefono).toBeNull();
    expect(result.correoContacto).toBe("contacto@envasesvalle.com");
  });

  it("rejects empty update payload with ValidationError", async () => {
    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn(),
      updateByUsuarioId: vi.fn(),
    };

    const useCase = new UpdateCustomerProfileUseCase(repo);
    await expect(useCase.execute(USER_A_ID, {})).rejects.toBeInstanceOf(ValidationError);
    expect(repo.updateByUsuarioId).not.toHaveBeenCalled();
  });

  it("rejects forbidden or unknown fields like nit, razonSocial, usuarioId, or role", async () => {
    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn(),
      updateByUsuarioId: vi.fn(),
    };

    const useCase = new UpdateCustomerProfileUseCase(repo);

    for (const payload of [
      { nit: "900000000-1" },
      { razonSocial: "Otra Empresa S.A.S." },
      { usuarioId: USER_B_ID, nombreContacto: "Intento" },
      { role: "administrador", nombreContacto: "Intento" },
      { correoContacto: "no-es-correo" },
      { nombreContacto: "A" },
    ]) {
      await expect(useCase.execute(USER_A_ID, payload)).rejects.toBeInstanceOf(ValidationError);
    }

    expect(repo.updateByUsuarioId).not.toHaveBeenCalled();
  });

  it("throws CustomerProfileNotFoundError when profile does not exist", async () => {
    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn(),
      updateByUsuarioId: vi.fn().mockResolvedValue(null),
    };

    const useCase = new UpdateCustomerProfileUseCase(repo);
    await expect(
      useCase.execute(USER_A_ID, { nombreContacto: "Laura Gómez" })
    ).rejects.toBeInstanceOf(CustomerProfileNotFoundError);
  });

  it("rejects mismatched ownership if repository returns another customer's record (RNF-07)", async () => {
    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn(),
      updateByUsuarioId: vi.fn().mockResolvedValue(makeCustomer({ usuarioId: USER_B_ID })),
    };

    const useCase = new UpdateCustomerProfileUseCase(repo);
    await expect(
      useCase.execute(USER_A_ID, { nombreContacto: "Laura Gómez" })
    ).rejects.toBeInstanceOf(CustomerProfileNotFoundError);
  });
});
