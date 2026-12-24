import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { ApplicationError, ValidationError } from './errors.js';
import { OrderService, type PlaceOrderRequest } from './order.js';
import { Inventory } from './stock.js';

type ServerOptions = {
  inventory?: Inventory;
};

function sendJson(response: ServerResponse, statusCode: number, body: unknown): void {
  response.writeHead(statusCode, { 'content-type': 'application/json' });
  response.end(JSON.stringify(body));
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ValidationError('Request body must be valid JSON');
  }
}

export function createOrderServer(options: ServerOptions = {}): Server {
  const inventory = options.inventory ?? new Inventory({ 'sku-coffee': 20, 'sku-mug': 10 });
  const orders = new OrderService(inventory);

  return createServer(async (request, response) => {
    try {
      if (request.method === 'GET' && request.url === '/health') {
        sendJson(response, 200, { status: 'ok' });
        return;
      }

      if (request.method === 'POST' && request.url === '/orders') {
        const payload = (await readJson(request)) as PlaceOrderRequest;
        sendJson(response, 201, orders.placeOrder(payload));
        return;
      }

      sendJson(response, 404, { code: 'NOT_FOUND', message: 'Route not found' });
    } catch (error) {
      if (error instanceof ApplicationError) {
        sendJson(response, error.statusCode, {
          code: error.code,
          message: error.message,
          details: error.details,
        });
        return;
      }

      sendJson(response, 500, { code: 'INTERNAL_ERROR', message: 'Unexpected application error' });
    }
  });
}

if (process.env.NODE_ENV !== 'test') {
  const port = Number.parseInt(process.env.PORT ?? '3000', 10);
  if (!Number.isInteger(port) || port <= 0 || port > 65_535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  createOrderServer().listen(port, '0.0.0.0', () => {
    console.log(`Order API listening on port ${port}`);
  });
}
