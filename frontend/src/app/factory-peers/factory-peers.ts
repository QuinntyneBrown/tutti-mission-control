import {Component, input} from '@angular/core';
import {FactoryPeer} from './factory-peer';
import {peerAvailability} from './peer-availability';
import {Machine} from '../workspace/machine';

@Component({
  selector: 'app-factory-peers',
  styleUrl: './factory-peers.scss',
  templateUrl: './factory-peers.html',
})
export class FactoryPeers {
  readonly reporter = input.required<Machine>();
  readonly peers = input.required<FactoryPeer[]>();
  readonly availability = peerAvailability;
}
