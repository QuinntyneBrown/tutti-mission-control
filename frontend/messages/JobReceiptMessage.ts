export interface JobReceiptMessage {
  itemId: string;
  status: string;
  createdAt: string;
}

export function validateJobReceipt(value: unknown): JobReceiptMessage {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 3)
    throw new TypeError('Invalid JobReceipt');
  const data = value as Record<string, unknown>;
  if (!Object.hasOwn(data, 'itemId') || typeof data.itemId !== 'string') throw new TypeError('Invalid JobReceipt.itemId');
  if (!Object.hasOwn(data, 'status') || typeof data.status !== 'string') throw new TypeError('Invalid JobReceipt.status');
  if (!Object.hasOwn(data, 'createdAt') || typeof data.createdAt !== 'string') throw new TypeError('Invalid JobReceipt.createdAt');
  return value as JobReceiptMessage;
}

export function serializeJobReceipt(value: JobReceiptMessage): string {
  return JSON.stringify(validateJobReceipt(value));
}

export function deserializeJobReceipt(json: string): JobReceiptMessage {
  return validateJobReceipt(JSON.parse(json));
}