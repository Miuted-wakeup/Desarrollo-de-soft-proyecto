import { RequestNotFoundError } from "../domain/errors";
import type {
  CustomerRequest,
  NewRequest,
  RequestDetail,
  RequestFilters,
  RequestRepository,
} from "../domain/request";

export class RequestUseCases {
  constructor(private readonly repository: RequestRepository) {}

  create(usuarioId: string, data: NewRequest): Promise<CustomerRequest> {
    return this.repository.create(usuarioId, data);
  }

  list(usuarioId: string, filters: RequestFilters): Promise<CustomerRequest[]> {
    return this.repository.list(usuarioId, filters);
  }

  async getById(usuarioId: string, id: string): Promise<RequestDetail> {
    const found = await this.repository.findById(usuarioId, id);
    if (!found) {
      throw new RequestNotFoundError();
    }
    return found;
  }
}
