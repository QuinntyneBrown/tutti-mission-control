export interface RecentJob {
  kind: string;
  status: string;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
}
