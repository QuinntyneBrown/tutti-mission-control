export interface ObservationMessage {
  id: string;
  source: string;
  at: string;
  run: string;
  job: string;
  key: string;
  value: Record<string, unknown>;
}

export function validateObservation(value: unknown): ObservationMessage {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 7)
    throw new TypeError('Invalid Observation');
  const data = value as Record<string, unknown>;
  if (!Object.hasOwn(data, 'id') || typeof data.id !== 'string') throw new TypeError('Invalid Observation.id');
  if (!Object.hasOwn(data, 'source') || typeof data.source !== 'string') throw new TypeError('Invalid Observation.source');
  if (!Object.hasOwn(data, 'at') || typeof data.at !== 'string') throw new TypeError('Invalid Observation.at');
  if (!Object.hasOwn(data, 'run') || typeof data.run !== 'string') throw new TypeError('Invalid Observation.run');
  if (!Object.hasOwn(data, 'job') || typeof data.job !== 'string') throw new TypeError('Invalid Observation.job');
  if (!Object.hasOwn(data, 'key') || typeof data.key !== 'string') throw new TypeError('Invalid Observation.key');
  if (!Object.hasOwn(data, 'value') || !data.value || typeof data.value !== 'object' || Array.isArray(data.value)) throw new TypeError('Invalid Observation.value');
  return value as ObservationMessage;
}

export function serializeObservation(value: ObservationMessage): string {
  return JSON.stringify(validateObservation(value));
}

export function deserializeObservation(json: string): ObservationMessage {
  return validateObservation(JSON.parse(json));
}