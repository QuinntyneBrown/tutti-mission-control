/** A change on the board, independent of local job observations. */
export interface CommandStatus {
  run: string;
  at: string;
  status: string;
}
