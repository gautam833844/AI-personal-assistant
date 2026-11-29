import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types/task';
import { Plan } from '../types/plan';
import { Note } from '../types/note';
import { Reminder } from '../types/reminder';
import { Profile } from '../types/profile';
import { Expense, BudgetConfig } from '../types/expense';
import { SavingsJar } from '../types/savings';
import { Habit } from '../types/habit';
import { DailyRoutineState } from '../types/routine';
import { INITIAL_SAMPLE_TASKS } from '../data/sampleTasks';
import { INITIAL_SAMPLE_PLANS } from '../data/samplePlans';
import { INITIAL_SAMPLE_NOTES } from '../data/sampleNotes';
import { INITIAL_SAMPLE_REMINDERS } from '../data/sampleReminders';
import { INITIAL_SAMPLE_PROFILE } from '../data/sampleProfile';
import { INITIAL_SAMPLE_EXPENSES, INITIAL_SAMPLE_BUDGET } from '../data/sampleExpenses';
import { INITIAL_SAMPLE_SAVINGS } from '../data/sampleSavings';
import { INITIAL_SAMPLE_HABITS } from '../data/sampleHabits';
import { INITIAL_DAILY_ROUTINE } from '../data/sampleRoutine';
import { refreshAllWidgets } from '../widgets/widgetUpdater';

export const STORAGE_KEYS = {
  TASKS: '@per_ai_tasks',
  PLANS: '@per_ai_plans',
  NOTES: '@per_ai_notes',
  REMINDERS: '@per_ai_reminders',
  PROFILE: '@per_ai_profile',
  EXPENSES: '@per_ai_expenses',
  BUDGET: '@per_ai_budget',
  SAVINGS: '@per_ai_savings',
  HABITS: '@per_ai_habits',
  SCRATCHPAD: '@per_ai_scratchpad',
  WHITEBOARD: '@per_ai_whiteboard',
  THEME: '@per_ai_theme',
  DAILY_ROUTINE: '@per_ai_daily_routine',
} as const;

export interface WhiteboardStroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

/**
 * Generic loadData function with try/catch and fallback
 */
export async function loadData<T>(key: string, fallbackData: T): Promise<T> {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue) as T;
    }
    return fallbackData;
  } catch (error) {
    console.warn(`[storageService] Error loading data for key "${key}":`, error);
    return fallbackData;
  }
}

/**
 * Generic saveData function with try/catch
 */
export async function saveData<T>(key: string, data: T): Promise<boolean> {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(key, jsonValue);
    return true;
  } catch (error) {
    console.warn(`[storageService] Error saving data for key "${key}":`, error);
    return false;
  }
}

/**
 * Generic removeData function with try/catch
 */
export async function removeData(key: string): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`[storageService] Error removing data for key "${key}":`, error);
    return false;
  }
}

// --- Domain-Specific Helpers ---

export async function loadTasks(): Promise<Task[]> {
  return loadData<Task[]>(STORAGE_KEYS.TASKS, INITIAL_SAMPLE_TASKS);
}

export async function saveTasks(tasks: Task[]): Promise<boolean> {
  const ok = await saveData<Task[]>(STORAGE_KEYS.TASKS, tasks);
  void refreshAllWidgets();
  return ok;
}

export async function loadPlans(): Promise<Plan[]> {
  return loadData<Plan[]>(STORAGE_KEYS.PLANS, INITIAL_SAMPLE_PLANS);
}

export async function savePlans(plans: Plan[]): Promise<boolean> {
  return saveData<Plan[]>(STORAGE_KEYS.PLANS, plans);
}

export async function loadNotes(): Promise<Note[]> {
  return loadData<Note[]>(STORAGE_KEYS.NOTES, INITIAL_SAMPLE_NOTES);
}

export async function saveNotes(notes: Note[]): Promise<boolean> {
  return saveData<Note[]>(STORAGE_KEYS.NOTES, notes);
}

export async function loadReminders(): Promise<Reminder[]> {
  return loadData<Reminder[]>(STORAGE_KEYS.REMINDERS, INITIAL_SAMPLE_REMINDERS);
}

export async function saveReminders(reminders: Reminder[]): Promise<boolean> {
  return saveData<Reminder[]>(STORAGE_KEYS.REMINDERS, reminders);
}

export async function loadProfile(): Promise<Profile> {
  return loadData<Profile>(STORAGE_KEYS.PROFILE, INITIAL_SAMPLE_PROFILE);
}

export async function saveProfile(profile: Profile): Promise<boolean> {
  return saveData<Profile>(STORAGE_KEYS.PROFILE, profile);
}

// --- Expenses & Budget ---

export async function loadExpenses(): Promise<Expense[]> {
  return loadData<Expense[]>(STORAGE_KEYS.EXPENSES, INITIAL_SAMPLE_EXPENSES);
}

export async function saveExpenses(expenses: Expense[]): Promise<boolean> {
  const ok = await saveData<Expense[]>(STORAGE_KEYS.EXPENSES, expenses);
  void refreshAllWidgets();
  return ok;
}

export async function loadBudget(): Promise<BudgetConfig> {
  return loadData<BudgetConfig>(STORAGE_KEYS.BUDGET, INITIAL_SAMPLE_BUDGET);
}

export async function saveBudget(budget: BudgetConfig): Promise<boolean> {
  const ok = await saveData<BudgetConfig>(STORAGE_KEYS.BUDGET, budget);
  void refreshAllWidgets();
  return ok;
}

// --- Savings Jars ---

export async function loadSavingsJars(): Promise<SavingsJar[]> {
  return loadData<SavingsJar[]>(STORAGE_KEYS.SAVINGS, INITIAL_SAMPLE_SAVINGS);
}

export async function saveSavingsJars(jars: SavingsJar[]): Promise<boolean> {
  return saveData<SavingsJar[]>(STORAGE_KEYS.SAVINGS, jars);
}

// --- Habits & Life Hub ---

export async function loadHabits(): Promise<Habit[]> {
  return loadData<Habit[]>(STORAGE_KEYS.HABITS, INITIAL_SAMPLE_HABITS);
}

export async function saveHabits(habits: Habit[]): Promise<boolean> {
  return saveData<Habit[]>(STORAGE_KEYS.HABITS, habits);
}

export async function loadScratchpad(): Promise<string> {
  return loadData<string>(STORAGE_KEYS.SCRATCHPAD, 'Quick notes & thoughts...');
}

export async function saveScratchpad(text: string): Promise<boolean> {
  return saveData<string>(STORAGE_KEYS.SCRATCHPAD, text);
}

export async function loadWhiteboardStrokes(): Promise<WhiteboardStroke[]> {
  return loadData<WhiteboardStroke[]>(STORAGE_KEYS.WHITEBOARD, []);
}

export async function saveWhiteboardStrokes(strokes: WhiteboardStroke[]): Promise<boolean> {
  return saveData<WhiteboardStroke[]>(STORAGE_KEYS.WHITEBOARD, strokes);
}

// --- Daily Routine ---

export async function loadDailyRoutine(): Promise<DailyRoutineState> {
  const loaded = await loadData<DailyRoutineState>(
    STORAGE_KEYS.DAILY_ROUTINE,
    INITIAL_DAILY_ROUTINE
  );
  if (!loaded || !Array.isArray(loaded.items)) {
    return INITIAL_DAILY_ROUTINE;
  }
  return {
    masterMuted: Boolean(loaded.masterMuted),
    items: loaded.items,
  };
}

export async function saveDailyRoutine(routineState: DailyRoutineState): Promise<boolean> {
  const ok = await saveData<DailyRoutineState>(STORAGE_KEYS.DAILY_ROUTINE, routineState);
  void refreshAllWidgets();
  return ok;
}

// --- 1-Click JSON Backup & Restore ---

export interface FullAppBackup {
  version: string;
  exportedAt: string;
  data: {
    tasks: Task[];
    plans: Plan[];
    notes: Note[];
    reminders: Reminder[];
    profile: Profile;
    expenses: Expense[];
    budget: BudgetConfig;
    savings: SavingsJar[];
    habits: Habit[];
    scratchpad: string;
    whiteboard?: WhiteboardStroke[];
    theme?: string;
    dailyRoutine?: DailyRoutineState;
  };
}

export async function exportAllDataAsJson(): Promise<string> {
  const [
    tasks,
    plans,
    notes,
    reminders,
    profile,
    expenses,
    budget,
    savings,
    habits,
    scratchpad,
    whiteboard,
    savedTheme,
    dailyRoutine,
  ] = await Promise.all([
    loadTasks(),
    loadPlans(),
    loadNotes(),
    loadReminders(),
    loadProfile(),
    loadExpenses(),
    loadBudget(),
    loadSavingsJars(),
    loadHabits(),
    loadScratchpad(),
    loadWhiteboardStrokes(),
    AsyncStorage.getItem(STORAGE_KEYS.THEME),
    loadDailyRoutine(),
  ]);

  const backup: FullAppBackup = {
    version: '1.2.0',
    exportedAt: new Date().toISOString(),
    data: {
      tasks,
      plans,
      notes,
      reminders,
      profile,
      expenses,
      budget,
      savings,
      habits,
      scratchpad,
      whiteboard,
      theme: savedTheme || 'light',
      dailyRoutine,
    },
  };

  return JSON.stringify(backup, null, 2);
}

export async function importAllDataFromJson(jsonString: string): Promise<{ success: boolean; message: string }> {
  try {
    const parsed = JSON.parse(jsonString) as FullAppBackup;
    if (!parsed || !parsed.data || typeof parsed.data !== 'object') {
      return { success: false, message: 'Invalid backup file format: missing data payload' };
    }

    const {
      tasks,
      plans,
      notes,
      reminders,
      profile,
      expenses,
      budget,
      savings,
      habits,
      scratchpad,
      whiteboard,
      theme,
      dailyRoutine,
    } = parsed.data;

    await Promise.all([
      Array.isArray(tasks) ? saveTasks(tasks) : Promise.resolve(),
      Array.isArray(plans) ? savePlans(plans) : Promise.resolve(),
      Array.isArray(notes) ? saveNotes(notes) : Promise.resolve(),
      Array.isArray(reminders) ? saveReminders(reminders) : Promise.resolve(),
      profile ? saveProfile(profile) : Promise.resolve(),
      Array.isArray(expenses) ? saveExpenses(expenses) : Promise.resolve(),
      budget ? saveBudget(budget) : Promise.resolve(),
      Array.isArray(savings) ? saveSavingsJars(savings) : Promise.resolve(),
      Array.isArray(habits) ? saveHabits(habits) : Promise.resolve(),
      typeof scratchpad === 'string' ? saveScratchpad(scratchpad) : Promise.resolve(),
      Array.isArray(whiteboard) ? saveWhiteboardStrokes(whiteboard) : Promise.resolve(),
      dailyRoutine && Array.isArray(dailyRoutine.items)
        ? saveDailyRoutine(dailyRoutine)
        : Promise.resolve(),
      theme === 'light' || theme === 'dark'
        ? AsyncStorage.setItem(STORAGE_KEYS.THEME, theme)
        : Promise.resolve(),
    ]);

    void refreshAllWidgets();
    return { success: true, message: 'Backup imported and restored successfully!' };
  } catch (error) {
    return { success: false, message: `Failed to parse backup JSON: ${error instanceof Error ? error.message : String(error)}` };
  }
}

/**
 * Generates an Excel/Google Sheets compatible CSV export of expenses (100% free & offline).
 */
export function exportExpensesAsCsv(expenses: Expense[]): string {
  const escapeCsv = (val: string | number | boolean | undefined) => {
    const str = val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = ['Date', 'Title', 'Category', 'Amount (INR)', 'Payment Method', 'Recurring Bill', 'Notes', 'Tag'].join(',');
  const rows = expenses.map((e) =>
    [
      escapeCsv(e.date),
      escapeCsv(e.title),
      escapeCsv(e.category),
      escapeCsv(e.amount),
      escapeCsv(e.paymentMethod),
      escapeCsv(e.isRecurring ? 'Yes' : 'No'),
      escapeCsv(e.notes),
      escapeCsv(e.tag),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
