export interface SubmitJobMessage {
  submissionId: string;
  prompt: string;
}

export function validateSubmitJob(value: unknown): SubmitJobMessage {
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