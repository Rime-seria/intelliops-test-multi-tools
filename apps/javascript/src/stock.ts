import { InsufficientStockError, ValidationError } from './errors.js';

export type StockReservation = {
  sku: string;
  quantity: number;
};

export class Inventory {
  private readonly quantities = new Map<string, number>();

  constructor(initialStock: Record<string, number>) {
    for (const [sku, quantity] of Object.entries(initialStock)) {
      if (!Number.isInteger(quantity) || quantity < 0) {
        throw new ValidationError('Initial stock must be a non-negative integer', { sku });
      }
      this.quantities.set(sku, quantity);
    }
  }

  available(sku: string): number {
    return this.quantities.get(sku) ?? 0;
  }

  reserve(lines: StockReservation[]): void {
    const requestedBySku = new Map<string, number>();

    for (const line of lines) {
      if (!line.sku.trim() || !Number.isInteger(line.quantity) || line.quantity <= 0) {
        throw new ValidationError('Stock reservations require a SKU and positive quantity');
      }
      requestedBySku.set(line.sku, (requestedBySku.get(line.sku) ?? 0) + line.quantity);
    }

    for (const [sku, requested] of requestedBySku) {
      const available = this.available(sku);
      if (available < requested) {
        throw new InsufficientStockError(sku, requested, available);
      }
    }

    for (const [sku, requested] of requestedBySku) {
      this.quantities.set(sku, this.available(sku) - requested);
    }
  }
}
