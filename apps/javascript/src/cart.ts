import { ValidationError } from './errors.js';

export type CartLine = {
  sku: string;
  unitPriceCents: number;
  quantity: number;
};

export type Discount = {
  code: string;
  basisPoints: number;
};

export type CartTotals = {
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
};

function validateLine(line: CartLine): void {
  if (!line.sku.trim()) {
    throw new ValidationError('Every cart line requires a SKU');
  }
  if (!Number.isInteger(line.unitPriceCents) || line.unitPriceCents < 0) {
    throw new ValidationError('Unit price must be a non-negative integer', { sku: line.sku });
  }
  if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
    throw new ValidationError('Quantity must be a positive integer', { sku: line.sku });
  }
}

export function calculateCart(lines: CartLine[], discount?: Discount): CartTotals {
  if (lines.length === 0) {
    throw new ValidationError('An order must contain at least one line');
  }

  lines.forEach(validateLine);
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.unitPriceCents * line.quantity,
    0,
  );

  if (discount && (!Number.isInteger(discount.basisPoints) || discount.basisPoints < 0 || discount.basisPoints > 10_000)) {
    throw new ValidationError('Discount must be between 0 and 100 percent', { code: discount.code });
  }

  const discountCents = discount
    ? Math.round((subtotalCents * discount.basisPoints) / 10_000)
    : 0;
    ? Math.floor((subtotalCents * discount.basisPoints) / 10_000)
    : 0;

  return {
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
  };
}
