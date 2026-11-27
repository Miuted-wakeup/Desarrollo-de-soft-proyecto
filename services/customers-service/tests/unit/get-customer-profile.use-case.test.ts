import { describe, expect, it, vi } from "vitest";
import { GetCustomerProfileUseCase } from "../../src/application/use-cases/get-customer-profile.use-case";
import type { Customer } from "../../src/domain/entities/customer";
import { CustomerProfileNotFoundError } from "../../src/domain/errors/domain-errors";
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
    actualizadoEn: new Date("2026-11-10T12:00:00.000Z"),
    direcciones: [
      {
        id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        direccion: "Calle 15 # 32-45",
        ciudad: "Yumbo",
        departamento: "Valle del Cauca",
        pais: "Colombia",
        esPrincipal: true,
      },
    ],
    ...overrides,
  };
}

describe("GetCustomerProfileUseCase (T3T1-100 / T3T1-101 / T3T1-102)", () => {
  it("returns the mapped profile DTO for the authenticated user", async () => {
    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn().mockResolvedValue(makeCustomer()),
    };

    const useCase = new GetCustomerProfileUseCase(repo);
    const result = await useCase.execute(USER_A_ID);

    expect(repo.findByUsuarioId).toHaveBeenCalledWith(USER_A_ID);
    expect(result).toEqual({
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      usuarioId: USER_A_ID,
      razonSocial: "Envases Industriales del Valle S.A.S.",
      nit: "900123456-7",
      nombreContacto: "Laura Gómez",
      telefono: "+57 310 555 0101",
      correoContacto: "compras@envasesvalle.com",
      creadoEn: "2026-11-01T10:00:00.000Z",
      actualizadoEn: "2026-11-10T12:00:00.000Z",
      direcciones: [
        {
          id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          direccion: "Calle 15 # 32-45",
          ciudad: "Yumbo",
          departamento: "Valle del Cauca",
          pais: "Colombia",
          esPrincipal: true,
        },
      ],
    });
  });

  it("throws CustomerProfileNotFoundError when no profile exists for the user", async () => {
    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn().mockResolvedValue(null),
    };

    const useCase = new GetCustomerProfileUseCase(repo);
    await expect(useCase.execute(USER_A_ID)).rejects.toBeInstanceOf(CustomerProfileNotFoundError);
  });

  it("rejects mismatched ownership even if a faulty repository returns another user's record (RNF-07)", async () => {
    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn().mockResolvedValue(makeCustomer({ usuarioId: USER_B_ID })),
    };

    const useCase = new GetCustomerProfileUseCase(repo);
    await expect(useCase.execute(USER_A_ID)).rejects.toBeInstanceOf(CustomerProfileNotFoundError);
  });

  it("strips any unexpected sensitive fields via strict DTO allowlist (RF-02)", async () => {
    const dirtyRecord = {
      ...makeCustomer(),
      password_hash: "$2b$12$secret",
      passwordHash: "$2b$12$secret",
      refreshToken: "rt_secret",
      token_hash: "th_secret",
    } as Customer;

    const repo: CustomerRepository = {
      findByUsuarioId: vi.fn().mockResolvedValue(dirtyRecord),
    };

    const useCase = new GetCustomerProfileUseCase(repo);
    const result = await useCase.execute(USER_A_ID);

    expect(result).not.toHaveProperty("password_hash");
    expect(result).not.toHaveProperty("passwordHash");
    expect(result).not.toHaveProperty("refreshToken");
    expect(result).not.toHaveProperty("token_hash");
  });
});
