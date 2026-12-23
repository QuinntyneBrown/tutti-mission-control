export interface FactoryPeer {
  nodeId: string;
  cpu: number | null;
  name: string;
  status: 'online' | 'offline' | 'suspect' | 'incompatible';
  accepting: boolean;
  unreachable: boolean;
  freeSlots: number | null;
  totalSlots: number;
}
