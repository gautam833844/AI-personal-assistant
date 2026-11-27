export type PaymentMethod = 'UPI' | 'Cash' | 'Card' | 'NetBanking';

export type ExpenseCategory =
  | 'Food'
  | 'Enjoyment'
  | 'Travel'
  | 'Bills'
  | 'Shopping'
  | 'Health'
  | 'Study'
  | 'Other'
  // Backwards-compatible aliases
  | 'Food & Dining'
  | 'Groceries'
  | 'Transport'
  | 'Bills & Utilities'
  | 'Entertainment'
  | 'Education';

export const CANONICAL_CATEGORIES = [
  'Food',
  'Enjoyment',
  'Travel',
  'Bills',
  'Shopping',
  'Health',
  'Study',
  'Other',
] as const;

export type CanonicalCategory = (typeof CANONICAL_CATEGORIES)[number];

export function normalizeCategory(category: string): CanonicalCategory {
  switch (category) {
    case 'Food & Dining':
    case 'Groceries':
    case 'Food':
      return 'Food';
    case 'Entertainment':
    case 'Enjoyment':
      return 'Enjoyment';
    case 'Transport':
    case 'Travel':
      return 'Travel';
    case 'Bills & Utilities':
    case 'Bills':
      return 'Bills';
    case 'Education':
    case 'Study':
      return 'Study';
    case 'Health':
      return 'Health';
    case 'Shopping':
      return 'Shopping';
    default:
      return 'Other';
  }
}

export interface Expense {
  id: string;
  title: string;
  amount: number; // in ₹ (INR)
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM AM/PM
  notes?: string;
  isRecurring?: boolean; // For recurring subscriptions/bills
  tag?: string;
}

export interface BudgetConfig {
  monthlyBudget: number; // e.g. 20000
  monthYear: string; // e.g. '2026-11'
}
