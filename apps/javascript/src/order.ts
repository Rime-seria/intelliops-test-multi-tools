import { calculateCart, type CartLine, type Discount } from './cart.js';
import { ValidationError } from './errors.js';
import { shippingCostCents } from './shipping.js';
import { Inventory } from './stock.js';

export type PlaceOrderRequest = {
  customerId: string;
  country: string;
  lines: CartLine[];
  discount?: Discount;
};

export type Order = {
  id: string;
  customerId: string;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
};

export class OrderService {
  private nextOrderNumber = 1;

  constructor(private readonly inventory: Inventory) {}

  placeOrder(request: PlaceOrderRequest): Order {
    if (!request.customerId?.trim()) {
      throw new ValidationError('Customer ID is required');
    }
    if (!Array.isArray(request.lines)) {
      throw new ValidationError('Order lines must be an array');
    }

    const cart = calculateCart(request.lines, request.discount);
    const shippingCents = shippingCostCents(request.country, cart.totalCents);

    this.inventory.reserve(
      request.lines.map(({ sku, quantity }) => ({ sku, quantity })),
    );

    const order: Order = {
      id: `order-${this.nextOrderNumber}`,
      customerId: request.customerId,
      subtotalCents: cart.subtotalCents,
      discountCents: cart.discountCents,
      shippingCents,
      totalCents: cart.totalCents + shippingCents,
    };
    this.nextOrderNumber += 1;
    return order;
  }
}
