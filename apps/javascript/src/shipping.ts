import { ValidationError } from './errors.js';

const SUPPORTED_COUNTRIES = new Set(['FR', 'MA', 'US']);

export function shippingCostCents(country: string, merchandiseTotalCents: number): number {
  if (!SUPPORTED_COUNTRIES.has(country)) {
    throw new ValidationError('Shipping country is not supported', { country });
  }

  if (merchandiseTotalCents >= 5_000) {
    return 0;
  }

  return country === 'US' ? 999 : 499;
}
