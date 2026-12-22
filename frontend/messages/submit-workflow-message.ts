export interface SubmitWorkflowMessage {
  submissionId: string;
  key: string;
  machine: string;
  inputs: Record<string, unknown>;
}

export function validateSubmitWorkflow(value: unknown): SubmitWorkflowMessage {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 4)
    throw new TypeError('Invalid SubmitWorkflow');
  const data = value as Record<string, unknown>;
  if (!Object.hasOwn(data, 'submissionId') || typeof data.submissionId !== 'string') throw new TypeError('Invalid SubmitWorkflow.submissionId');
  if (!Object.hasOwn(data, 'key') || typeof data.key !== 'string') throw new TypeError('Invalid SubmitWorkflow.key');
  if (!Object.hasOwn(data, 'machine') || typeof data.machine !== 'string') throw new TypeError('Invalid SubmitWorkflow.machine');
  if (!Object.hasOwn(data, 'inputs') || !data.inputs || typeof data.inputs !== 'object' || Array.isArray(data.inputs)) throw new TypeError('Invalid SubmitWorkflow.inputs');
  return value as SubmitWorkflowMessage;
}

export function serializeSubmitWorkflow(value: SubmitWorkflowMessage): string {
  return JSON.stringify(validateSubmitWorkflow(value));
}

export function deserializeSubmitWorkflow(json: string): SubmitWorkflowMessage {
  return validateSubmitWorkflow(JSON.parse(json));
}