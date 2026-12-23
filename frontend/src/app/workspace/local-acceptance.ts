import type {Machine} from './machine';

export function localAcceptance(machine:Machine) {
  if (!machine.factory?.accepting) return 'Paused';
  if (machine.reachable===false) return 'Not accepting';
  return machine.reachable===true && machine.online ? 'Accepting work' : 'Acceptance unconfirmed';
}
