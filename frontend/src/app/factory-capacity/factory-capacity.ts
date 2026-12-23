import {Component, computed, input} from '@angular/core';
import {DatePipe} from '@angular/common';
import {localAcceptance} from '../workspace/local-acceptance';
import {Machine} from '../workspace/machine';
import {peerStatus} from '../factory-peers/peer-availability';

@Component({
  selector: 'app-factory-capacity',
  imports: [DatePipe],
  host: {class:'activity__panel factory-review__capacity'},
  templateUrl: './factory-capacity.html',
  styleUrl: './factory-capacity.scss',
})
export class FactoryCapacity {
  readonly source = input.required<Machine>();
  readonly computers = computed(() => {
    const machine = this.source();
    const local = machine.factory!;
    const service = machine.reachable===null ? 'Tutti check unknown' : machine.reachable ? 'Tutti reachable' : 'Tutti unreachable';
    const accepting = machine.online && machine.reachable===true && local.accepting;
    const source = {
      id:machine.id, name:machine.name, cpu:local.cpu, slots:local.slots,
      status:service+' · '+localAcceptance(machine),
      online:machine.online, accepting, free:null,
    };
    const peers = (machine.peers ?? []).map(peer => {
      const status = peerStatus(peer);
      const online = status==='Paused' || status==='Accepting';
      return {
        id:peer.nodeId, name:peer.name, cpu:online?peer.cpu:null, slots:peer.totalSlots,
        status, online, accepting:status==='Accepting', free:peer.freeSlots,
      };
    });
    return [source,...peers];
  });
  readonly totals = computed(() => {
    const all = this.computers();
    const accepting = all.filter(pc=>pc.accepting);
    const known = accepting.filter(pc=>pc.free!=null);
    const unchecked = this.source().reachable===null && !!this.source().factory?.accepting;
    const sum = known.reduce((n,pc)=>n+(pc.free??0),0);
    return {
      configured:all.reduce((n,pc)=>n+pc.slots,0),
      slots:accepting.reduce((n,pc)=>n+pc.slots,0),
      online:all.filter(pc=>pc.online).length,
      accepting:accepting.length,
      unchecked,
      reported:known.length || (!accepting.length && !unchecked) ? sum : null,
      missing:accepting.filter(pc=>pc.free==null).map(pc=>pc.name),
    };
  });
}
