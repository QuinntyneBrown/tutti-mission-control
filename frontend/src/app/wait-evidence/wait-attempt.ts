import type {Sample} from '../dashboard/sample';
import type {WaitVisit} from './wait-visit';

export interface WaitAttempt {
  first: Sample;
  visits: WaitVisit[];
  stop?: Sample;
}
