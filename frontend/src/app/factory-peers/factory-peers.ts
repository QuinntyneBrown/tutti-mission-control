import { Component, input } from '@angular/core';
import { FactoryPeer } from './factory-peer';

@Component({
  selector: 'app-factory-peers',
  styleUrl: './factory-peers.scss',
  templateUrl: './factory-peers.html',
})
export class FactoryPeers {
  peers = input.required<FactoryPeer[]>();

  availability(peer: FactoryPeer) {
    if (peer.status === 'offline') return 'Offline';
    if (peer.status === 'incompatible') return 'Incompatible';
    if (peer.status === 'suspect') return 'Contact uncertain';
    if (peer.unreachable) return 'Unreachable';
    if (!peer.accepting) return 'Online · Paused';
    return `Online · ${peer.freeSlots} of ${peer.totalSlots} slots free`;
  }
}
