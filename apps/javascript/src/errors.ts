export type ErrorDetails = Record<string, string | number>;

export class ApplicationError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number,
    public readonly details?: ErrorDetails,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends ApplicationError {
  constructor(message: string, details?: ErrorDetails) {
    super('ORDER_VALIDATION_FAILED', message, 400, details);
  }
}

export class InsufficientStockError extends ApplicationError {
  constructor(sku: string, requested: number, available: number) {
    super('INSUFFICIENT_STOCK', `Insufficient stock for ${sku}`, 409, {
      sku,
      requested,
      available,
    });
  }
}
