import {Workflow} from './workflow';
export interface Machine {id:string;name:string;workflows:Workflow[];jobs:boolean;online:boolean;contact:string|null;reachable:boolean|null}
