import { totalWithTax } from './pricing';

const total = totalWithTax(
  [
    { unitPrice: 19.9, quantity: 2 },
    { unitPrice: 5, quantity: 1 },
  ],
  0.2,
);

const output = document.querySelector<HTMLParagraphElement>('#total');

if (output) {
  output.textContent = `Total TTC : ${total.toFixed(2)} €`;
}
