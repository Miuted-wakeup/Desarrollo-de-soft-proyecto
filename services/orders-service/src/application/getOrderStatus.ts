import { OrderRepository } from "../domain/order";
import { OrderNotFoundError } from "../domain/errors";
import { toStatusDto } from "./dto";

export class GetOrderStatus {
  constructor(private readonly repo: OrderRepository) {}

  async execute(input: { customerId: string; orderId: string }) {
    const order = await this.repo.findByIdAndCustomer(
      input.orderId,
      input.customerId,
    );
    if (!order) throw new OrderNotFoundError(); // ajeno o inexistente: misma respuesta
    return toStatusDto(order);
  }
}
