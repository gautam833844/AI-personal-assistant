import { Habit } from '../types/habit';

export const INITIAL_SAMPLE_HABITS: Habit[] = [
  {
    id: 'habit_1',
    title: 'Drink 2.5L Water',
    iconName: 'Droplet',
    color: '#0284c7',
    completedDates: ['2026-11-17', '2026-11-18', '2026-11-19'],
    currentStreak: 3,
    bestStreak: 14,
  },
  {
    id: 'habit_2',
    title: 'Daily Gym / Run',
    iconName: 'Dumbbell',
    color: '#e11d48',
    completedDates: ['2026-11-17', '2026-11-18'],
    currentStreak: 2,
    bestStreak: 9,
  },
  {
    id: 'habit_3',
    title: 'Read 20 Mins (Book/Paper)',
    iconName: 'BookOpen',
    color: '#9333ea',
    completedDates: ['2026-11-16', '2026-11-17', '2026-11-18'],
    currentStreak: 3,
    bestStreak: 21,
  },
  {
    id: 'habit_4',
    title: 'Code / Build for 1 Hour',
    iconName: 'Code',
    color: '#16a34a',
    completedDates: ['2026-11-15', '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19'],
    currentStreak: 5,
    bestStreak: 18,
  },
];
