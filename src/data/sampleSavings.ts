import { SavingsJar } from '../types/savings';

export const INITIAL_SAMPLE_SAVINGS: SavingsJar[] = [
  {
    id: 'jar_1',
    name: 'Emergency Fund',
    targetAmount: 50000,
    currentAmount: 28500,
    targetDate: '2027-03-31',
    color: '#16a34a',
    category: 'Safety',
    history: [
      {
        id: 'tx_1',
        amount: 5000,
        type: 'deposit',
        date: '2026-11-01',
        note: 'Monthly savings contribution',
      },
      {
        id: 'tx_2',
        amount: 3500,
        type: 'deposit',
        date: '2026-11-15',
        note: 'Stipend savings',
      },
    ],
  },
  {
    id: 'jar_2',
    name: 'M4 Mac / Laptop Upgrade',
    targetAmount: 85000,
    currentAmount: 42000,
    targetDate: '2027-01-15',
    color: '#2563eb',
    category: 'Gadgets',
    history: [
      {
        id: 'tx_3',
        amount: 10000,
        type: 'deposit',
        date: '2026-10-25',
        note: 'Freelance project milestone',
      },
    ],
  },
  {
    id: 'jar_3',
    name: 'Goa Trip with Batchmates',
    targetAmount: 18000,
    currentAmount: 12500,
    targetDate: '2026-12-28',
    color: '#ea580c',
    category: 'Travel',
    history: [
      {
        id: 'tx_4',
        amount: 4000,
        type: 'deposit',
        date: '2026-11-10',
        note: 'Trip pool deposit',
      },
    ],
  },
];
