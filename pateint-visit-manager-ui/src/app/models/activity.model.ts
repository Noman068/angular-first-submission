export interface ActivityLog {
  id: number;
  userId: number;
  username: string;
  action: string;
  entityType: string;
  entityId?: number;
  details?: string;
  timestamp: string;
  ipAddress?: string;
}
