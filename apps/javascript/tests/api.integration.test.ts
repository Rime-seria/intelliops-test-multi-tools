import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { createOrderServer } from '../src/server.js';
import { Inventory } from '../src/stock.js';

const openServers: ReturnType<typeof createOrderServer>[] = [];

afterEach(async () => {
  await Promise.all(
    openServers.splice(0).map(
      (server) => new Promise<void>((resolve) => server.close(() => resolve())),
    ),
  );
});

async function startApi(inventory: Inventory): Promise<string> {
  const server = createOrderServer({ inventory });
  openServers.push(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;
  return `http://127.0.0.1:${address.port}`;
}

describe('Order HTTP API', () => {
  it('creates a validated order and reserves its stock', async () => {
    const inventory = new Inventory({ 'sku-coffee': 4 });
    const baseUrl = await startApi(inventory);

    const response = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        customerId: 'customer-42',
        country: 'MA',
        lines: [{ sku: 'sku-coffee', unitPriceCents: 2_000, quantity: 2 }],
        discount: { code: 'WELCOME-10', basisPoints: 1_000 },
      }),
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      subtotalCents: 4_000,
      discountCents: 400,
      shippingCents: 499,
      totalCents: 4_099,
    });
    expect(inventory.available('sku-coffee')).toBe(2);
  });

  it('returns an application error without reserving stock when availability is insufficient', async () => {
    const inventory = new Inventory({ 'sku-mug': 1 });
    const baseUrl = await startApi(inventory);

    const response = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        customerId: 'customer-43',
        country: 'FR',
        lines: [{ sku: 'sku-mug', unitPriceCents: 1_000, quantity: 2 }],
      }),
    });

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      code: 'INSUFFICIENT_STOCK',
      details: { sku: 'sku-mug', requested: 2, available: 1 },
    });
    expect(inventory.available('sku-mug')).toBe(1);
  });
});
