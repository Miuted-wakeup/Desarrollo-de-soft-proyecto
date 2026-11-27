import type { PrismaClient } from "@prisma/client";
import type { Customer } from "../../domain/entities/customer";
import type { CustomerRepository } from "../../domain/repositories/customer-repository";

export class PrismaCustomerRepository implements CustomerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUsuarioId(usuarioId: string): Promise<Customer | null> {
    const record = await this.prisma.cliente.findUnique({
      where: { usuarioId },
      select: {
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
          orderBy: [{ esPrincipal: "desc" }, { ciudad: "asc" }],
          select: {
            id: true,
            direccion: true,
            ciudad: true,
            departamento: true,
            pais: true,
            esPrincipal: true,
          },
        },
      },
    });

    if (!record) {
      return null;
    }

    return record;
  }
}
