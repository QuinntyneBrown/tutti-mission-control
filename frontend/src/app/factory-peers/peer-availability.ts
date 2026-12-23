import type {FactoryPeer} from './factory-peer';

export function peerStatus(peer:FactoryPeer) {
  if (peer.status==='offline') return 'Offline';
  if (peer.status==='incompatible') return 'Incompatible';
  if (peer.status==='suspect') return 'Contact uncertain';
  if (peer.unreachable) return 'Unreachable';
  return peer.accepting ? 'Accepting' : 'Paused';
}

export function peerAvailability(peer:FactoryPeer) {
  const status = peerStatus(peer);
  if (status==='Paused') return 'Online · Paused';
  if (status!=='Accepting') return status;
  return peer.freeSlots==null ? 'Online · Free unknown' : 'Online · '+peer.freeSlots+' of '+peer.totalSlots+' slots free';
}
