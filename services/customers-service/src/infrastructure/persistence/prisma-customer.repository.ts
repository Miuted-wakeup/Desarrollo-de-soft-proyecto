import type { PrismaClient } from "../../../generated/client";
import type { Customer, UpdateCustomerProfileInput } from "../../domain/entities/customer";
import type { CustomerRepository } from "../../domain/repositories/customer-repository";

const CUSTOMER_SELECT = {
  id: true,
  usuarioId: true,
  razonSocial: true,
  nit: true,
  nombreContacto: true,
  telefono: true,
  correoContacto: true,
  creadoEn: true,
  actualizadoEn: true,
  direcciones: {
    orderBy: [{ esPrincipal: "desc" as const }, { ciudad: "asc" as const }],
    select: {
      id: true,
      direccion: true,
      ciudad: true,
      departamento: true,
      pais: true,
      esPrincipal: true,
    },
  },
};

export class PrismaCustomerRepository implements CustomerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUsuarioId(usuarioId: string): Promise<Customer | null> {
    const record = await this.prisma.cliente.findUnique({
      where: { usuarioId },
      select: CUSTOMER_SELECT,
    });

    if (!record) {
      return null;
    }

    return record;
  }

  async updateByUsuarioId(
    usuarioId: string,
    data: UpdateCustomerProfileInput
  ): Promise<Customer | null> {
    const existing = await this.prisma.cliente.findUnique({
      where: { usuarioId },
      select: { id: true },
    });

    if (!existing) {
      return null;
    }

    return this.prisma.cliente.update({
      where: { usuarioId },
      data,
      select: CUSTOMER_SELECT,
    });
  }
}
