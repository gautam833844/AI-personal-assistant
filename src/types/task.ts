export type PriorityType = 'low' | 'normal' | 'high';

export type TaskDateCategory = 'today' | 'upcoming';

export type RecurrenceInterval = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Task {
  id: string;
  title: string;
  dateCategory: TaskDateCategory;
  dateLabel?: string;
  dueDate?: string; // e.g. '2026-11-20'
  time?: string;
  priority: PriorityType;
  completed: boolean;
  tags?: string[]; // e.g. ['#college', '#bills', '#work']
  recurrence?: RecurrenceInterval; // For recurring bills & tasks
  amount?: number; // Optional ₹ amount for bills
}
