import { describe, expect, it } from 'vitest';
import { subtotal } from '../src/pricing';

describe('subtotal', () => {
  it('additionne les lignes du panier', () => {
    const amount = subtotal([
      { unitPrice: 12.5, quantity: 2 },
      { unitPrice: 5, quantity: 1 },
    ]);

    // Échec intentionnel : le résultat réel est 30.
    expect(amount).toBe(35);
  });
});
