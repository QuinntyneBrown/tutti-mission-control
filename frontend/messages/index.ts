import type { Provider } from '@angular/core';
import type { HubConnection } from '@microsoft/signalr';

export interface SubmitJobMessage {
  submissionId: string;
  prompt: string;
}

function validateSubmitJob(value: unknown): SubmitJobMessage {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 2)
    throw new TypeError('Invalid SubmitJob');
  const data = value as Record<string, unknown>;
  if (!Object.hasOwn(data, 'submissionId') || typeof data.submissionId !== 'string') throw new TypeError('Invalid SubmitJob.submissionId');
  if (!Object.hasOwn(data, 'prompt') || typeof data.prompt !== 'string') throw new TypeError('Invalid SubmitJob.prompt');
  return value as SubmitJobMessage;
}

export function serializeSubmitJob(value: SubmitJobMessage): string {
  return JSON.stringify(validateSubmitJob(value));
}

export function deserializeSubmitJob(json: string): SubmitJobMessage {
  return validateSubmitJob(JSON.parse(json));
}

export interface JobReceiptMessage {
  itemId: string;
  status: string;
  createdAt: string;
}

function validateJobReceipt(value: unknown): JobReceiptMessage {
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

export class MessageClient {
  constructor(private readonly connection: HubConnection) {}

  sendSubmitJob(value: SubmitJobMessage): Promise<void> {
    return this.connection.invoke<void>('SubmitJob', validateSubmitJob(value));
  }

  onSubmitJob(handler: (value: SubmitJobMessage) => void): () => void {
    const receive = (raw: unknown) => {
      let value: SubmitJobMessage;
      try { value = validateSubmitJob(raw); } catch { return; }
      handler(value);
    };
    this.connection.on('SubmitJob', receive);
    return () => this.connection.off('SubmitJob', receive);
  }

  sendJobReceipt(value: JobReceiptMessage): Promise<void> {
    return this.connection.invoke<void>('JobReceipt', validateJobReceipt(value));
  }

  onJobReceipt(handler: (value: JobReceiptMessage) => void): () => void {
    const receive = (raw: unknown) => {
      let value: JobReceiptMessage;
      try { value = validateJobReceipt(raw); } catch { return; }
      handler(value);
    };
    this.connection.on('JobReceipt', receive);
    return () => this.connection.off('JobReceipt', receive);
  }
}

export function provideMessages(connection: HubConnection): Provider {
  return { provide: MessageClient, useFactory: () => new MessageClient(connection) };
}