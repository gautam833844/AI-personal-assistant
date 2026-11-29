import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, BudgetConfig } from '../types/expense';
import { Task } from '../types/task';
import { DailyRoutineState, RoutineItem } from '../types/routine';
import { INITIAL_SAMPLE_EXPENSES, INITIAL_SAMPLE_BUDGET } from '../data/sampleExpenses';
import { INITIAL_SAMPLE_TASKS } from '../data/sampleTasks';
import { INITIAL_DAILY_ROUTINE, getCurrentAndNextRoutine, formatTime12Hour } from '../data/sampleRoutine';
import { getLocalDateString, getLocalMonthString } from '../utils/dateUtils';
import { formatINR } from '../utils/formatCurrency';

export interface WidgetSnapshot {
  isDark: boolean;
  todaySpentFormatted: string;
  remainingBudgetFormatted: string;
  isOverBudget: boolean;
  pendingTasksCount: number;
  topPendingTodayTasks: Task[];
  currentRoutine: RoutineItem | null;
  nextRoutine: RoutineItem | null;
  activeRoutineLabel: string;
  nextRoutineLabel: string;
}

const KEYS = {
  TASKS: '@per_ai_tasks',
  EXPENSES: '@per_ai_expenses',
  BUDGET: '@per_ai_budget',
  DAILY_ROUTINE: '@per_ai_daily_routine',
  THEME: '@per_ai_theme',
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw !== null) {
      return JSON.parse(raw) as T;
    }
  } catch (err) {
    console.warn(`[widgetData] Failed reading ${key}:`, err);
  }
  return fallback;
}

export async function loadWidgetSnapshot(): Promise<WidgetSnapshot> {
  const [expenses, tasks, budget, routineState, savedTheme] = await Promise.all([
    readJson<Expense[]>(KEYS.EXPENSES, INITIAL_SAMPLE_EXPENSES),
    readJson<Task[]>(KEYS.TASKS, INITIAL_SAMPLE_TASKS),
    readJson<BudgetConfig>(KEYS.BUDGET, INITIAL_SAMPLE_BUDGET),
    readJson<DailyRoutineState>(KEYS.DAILY_ROUTINE, INITIAL_DAILY_ROUTINE),
    AsyncStorage.getItem(KEYS.THEME).catch(() => 'light'),
  ]);

  const isDark = savedTheme === 'dark';
  const todayStr = getLocalDateString();
  const monthStr = getLocalMonthString();

  const todaySpent = expenses
    .filter((e) => e.date === todayStr)
    .reduce((sum, e) => sum + e.amount, 0);

  const monthlySpent = expenses
    .filter((e) => e.date.startsWith(monthStr))
    .reduce((sum, e) => sum + e.amount, 0);

  const monthlyLimit = budget?.monthlyBudget ?? INITIAL_SAMPLE_BUDGET.monthlyBudget;
  const remainingBudget = monthlyLimit - monthlySpent;
  const isOverBudget = remainingBudget < 0;

  const pendingTodayTasks = tasks.filter((t) => !t.completed && t.dateCategory === 'today');
  const allPendingTasks = tasks.filter((t) => !t.completed);
  const topPendingTodayTasks =
    pendingTodayTasks.length > 0
      ? pendingTodayTasks.slice(0, 3)
      : allPendingTasks.slice(0, 3);

  const routineItems = Array.isArray(routineState?.items)
    ? routineState.items
    : INITIAL_DAILY_ROUTINE.items;

  const { current, next } = getCurrentAndNextRoutine(routineItems, new Date());

  const activeSource = current || next;
  const activeRoutineLabel = activeSource
    ? `${formatTime12Hour(activeSource.startHour, activeSource.startMinute)} · ${activeSource.title}`
    : 'No routine scheduled';

  const nextRoutineLabel = next
    ? `Next: ${formatTime12Hour(next.startHour, next.startMinute)} · ${next.title}`
    : 'All routine blocks complete';

  return {
    isDark,
    todaySpentFormatted: formatINR(todaySpent),
    remainingBudgetFormatted: isOverBudget
      ? `-${formatINR(Math.abs(remainingBudget))}`
      : formatINR(remainingBudget),
    isOverBudget,
    pendingTasksCount: allPendingTasks.length,
    topPendingTodayTasks,
    currentRoutine: current,
    nextRoutine: next,
    activeRoutineLabel,
    nextRoutineLabel,
  };
}
