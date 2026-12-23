import type {Sample} from '../dashboard/sample';

export interface WaitVisit {
  state: 'Blocked' | 'Queued';
  observations: Sample[];
  exit?: Sample;
}
