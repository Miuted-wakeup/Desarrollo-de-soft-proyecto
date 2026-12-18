import type { PrismaClient, Solicitud } from "../../../generated/client";
import type {
  CustomerRequest,
  NewRequest,
  RequestDetail,
  RequestFilters,
  RequestRepository,
} from "../../domain/request";

function toDomain(row: Solicitud): CustomerRequest {
  const { id, tipo, asunto, descripcion, pedidoId, estado, creadaEn, actualizadaEn } = row;
  return { id, tipo, asunto, descripcion, pedidoId, estado, creadaEn, actualizadaEn };
}

export class PrismaRequestRepository implements RequestRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(usuarioId: string, data: NewRequest): Promise<CustomerRequest> {
    return toDomain(await this.prisma.solicitud.create({ data: { ...data, usuarioId } }));
  }

  async list(usuarioId: string, filters: RequestFilters): Promise<CustomerRequest[]> {
    const rows = await this.prisma.solicitud.findMany({
      where: { ...filters, usuarioId },
      orderBy: { creadaEn: "desc" },
    });
    return rows.map(toDomain);
  }

  async findById(usuarioId: string, id: string): Promise<RequestDetail | null> {
    const row = await this.prisma.solicitud.findFirst({
      where: { id, usuarioId },
      include: { respuestas: { orderBy: { creadaEn: "asc" } } },
    });
    if (!row) return null;
    return {
      ...toDomain(row),
      respuestas: row.respuestas.map(({ id, mensaje, creadaEn }) => ({ id, mensaje, creadaEn })),
    };
  }
}
