import { OrderRepository } from "../domain/order";
import { toOrderDto } from "./dto";

export class GetCustomerOrders {
  constructor(private readonly repo: OrderRepository) {}

  async execute(input: { customerId: string; page: number; limit: number }) {
    const { items, total } = await this.repo.findByCustomer(
      input.customerId,
      input.page,
      input.limit,
    );
    return {
      data: items.map(toOrderDto),
      meta: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / input.limit)),
      },
    };
  }
}
