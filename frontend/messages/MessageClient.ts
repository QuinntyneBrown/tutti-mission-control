import type { Provider } from '@angular/core';
import type { HubConnection } from '@microsoft/signalr';
import { type SubmitJobMessage, validateSubmitJob } from './SubmitJobMessage.js';
import { type JobReceiptMessage, validateJobReceipt } from './JobReceiptMessage.js';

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