export interface Habit {
  id: string;
  title: string;
  iconName?: string;
  color?: string;
  completedDates: string[]; // YYYY-MM-DD
  currentStreak: number;
  bestStreak: number;
}
