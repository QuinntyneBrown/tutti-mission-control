export interface FactoryPeer {
  nodeId: string;
  name: string;
  status: 'online' | 'offline' | 'suspect' | 'incompatible';
  accepting: boolean;
  unreachable: boolean;
  freeSlots: number;
  totalSlots: number;
}
