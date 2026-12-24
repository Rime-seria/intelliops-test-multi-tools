import { describe, expect, it } from 'vitest';
import { calculateCart } from '../src/cart.js';

describe('calculateCart', () => {
  it('calculates line totals and a percentage discount in integer cents', () => {
    const result = calculateCart(
      [
        { sku: 'sku-coffee', unitPriceCents: 1_999, quantity: 2 },
        { sku: 'sku-mug', unitPriceCents: 501, quantity: 1 },
      ],
      { code: 'WELCOME-15', basisPoints: 1_500 },
    );

    expect(result).toEqual({
      subtotalCents: 4_499,
      discountCents: 675,
      totalCents: 3_824,
    });
  });

  it('rounds a fractional cent discount to the nearest cent', () => {
    const result = calculateCart(
      [{ sku: 'sku-cable', unitPriceCents: 335, quantity: 1 }],
      { code: 'TEN', basisPoints: 1_000 },
    );

    expect(result.discountCents).toBe(34);
    expect(result.totalCents).toBe(301);
  });
});
