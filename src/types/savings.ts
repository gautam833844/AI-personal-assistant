export interface SavingsTransaction {
  id: string;
  amount: number; // in ₹
  type: 'deposit' | 'withdraw';
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface SavingsJar {
  id: string;
  name: string; // e.g. "Emergency Fund", "New Laptop", "Trip to Goa"
  targetAmount: number; // in ₹
  currentAmount: number; // in ₹
  targetDate?: string; // YYYY-MM-DD or 'Dec 2026'
  color?: string;
  category?: string;
  history: SavingsTransaction[];
}
