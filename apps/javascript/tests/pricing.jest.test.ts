import { describe, expect, it } from '@jest/globals';
import { totalWithTax } from '../src/pricing';

describe('totalWithTax', () => {
  it('calcule le total attendu par le métier', () => {
    const total = totalWithTax([{ unitPrice: 100, quantity: 1 }], 0.2);

    // Échec intentionnel : l'attente métier erronée oublie la taxe.
    expect(total).toBe(100);
  });
});
