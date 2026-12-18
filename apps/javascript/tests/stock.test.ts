import { describe, expect, it } from 'vitest';
import { InsufficientStockError } from '../src/errors.js';
import { Inventory } from '../src/stock.js';

describe('Inventory.reserve', () => {
  it('aggregates duplicate SKUs before checking and reserving stock', () => {
    const inventory = new Inventory({ 'sku-coffee': 5 });

    inventory.reserve([
      { sku: 'sku-coffee', quantity: 2 },
      { sku: 'sku-coffee', quantity: 3 },
    ]);

    expect(inventory.available('sku-coffee')).toBe(0);
  });

  it('does not partially mutate stock when one requested SKU is unavailable', () => {
    const inventory = new Inventory({ 'sku-coffee': 5, 'sku-mug': 1 });

    expect(() =>
      inventory.reserve([
        { sku: 'sku-coffee', quantity: 2 },
        { sku: 'sku-mug', quantity: 2 },
      ]),
    ).toThrow(InsufficientStockError);

    expect(inventory.available('sku-coffee')).toBe(5);
    expect(inventory.available('sku-mug')).toBe(1);
  });
});
