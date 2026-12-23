export interface Entry {
  at:string;
  status:string;
  actor:string|null;
  report?:{id:string;execution?:string;result?:string;jobs?:{id:string;state:string;reason?:string;observedAt?:string}[]};
}
