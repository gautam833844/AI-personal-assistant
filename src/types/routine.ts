export type RoutinePeriod = 'morning' | 'afternoon' | 'evening';

export interface RoutineItem {
  id: string;
  title: string;
  period: RoutinePeriod;
  /** 24-hour start hour (0-23) used for exact daily notification scheduling */
  startHour: number;
  /** Start minute (0-59) */
  startMinute: number;
  /** Optional 24-hour end hour (0-23) for active window detection */
  endHour?: number;
  /** Optional end minute (0-59) */
  endMinute?: number;
  /** Human-readable display label (e.g. "09:00 AM - 10:30 AM") */
  timeRangeLabel: string;
  /** Whether daily local alarm reminder is active for this item */
  enabled: boolean;
  /** Scheduled Expo notification identifier when active */
  notificationId?: string;
}

export interface DailyRoutineState {
  masterMuted: boolean;
  items: RoutineItem[];
}
