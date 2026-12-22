import type { Provider } from '@angular/core';
import type { HubConnection } from '@microsoft/signalr';
import { type SubmitJobMessage, validateSubmitJob } from './submit-job-message.js';
import { type SubmitWorkflowMessage, validateSubmitWorkflow } from './submit-workflow-message.js';
import { type ObservationMessage, validateObservation } from './observation-message.js';
import { type JobReceiptMessage, validateJobReceipt } from './job-receipt-message.js';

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

  sendSubmitWorkflow(value: SubmitWorkflowMessage): Promise<void> {
    return this.connection.invoke<void>('SubmitWorkflow', validateSubmitWorkflow(value));
  }

  onSubmitWorkflow(handler: (value: SubmitWorkflowMessage) => void): () => void {
    const receive = (raw: unknown) => {
      let value: SubmitWorkflowMessage;
      try { value = validateSubmitWorkflow(raw); } catch { return; }
      handler(value);
    };
    this.connection.on('SubmitWorkflow', receive);
    return () => this.connection.off('SubmitWorkflow', receive);
  }

  sendObservation(value: ObservationMessage): Promise<void> {
    return this.connection.invoke<void>('Observation', validateObservation(value));
  }

  onObservation(handler: (value: ObservationMessage) => void): () => void {
    const receive = (raw: unknown) => {
      let value: ObservationMessage;
      try { value = validateObservation(raw); } catch { return; }
      handler(value);
    };
    this.connection.on('Observation', receive);
    return () => this.connection.off('Observation', receive);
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