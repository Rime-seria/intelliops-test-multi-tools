export type CartLine = {
  unitPrice: number;
  quantity: number;
};

export function subtotal(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0);
}

export function totalWithTax(lines: CartLine[], taxRate: number): number {
  const amount = subtotal(lines);
  return Math.round(amount * (1 + taxRate) * 100) / 100;
}
