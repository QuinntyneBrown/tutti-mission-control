import {FactorySnapshot} from '../factory-overview/factory-snapshot';
import {FactoryPeer} from '../factory-peers/factory-peer';
import {Workflow} from './workflow';
export interface Machine {id:string;name:string;workflows:Workflow[];jobs:boolean;online:boolean;contact:string|null;reachable:boolean|null;factory:FactorySnapshot|null;peers:FactoryPeer[]|null}
