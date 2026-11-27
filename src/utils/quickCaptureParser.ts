import { ExpenseCategory, PaymentMethod, normalizeCategory } from '../types/expense';
import { PriorityType, TaskDateCategory } from '../types/task';
import { getLocalDateString } from './dateUtils';

export type QuickCaptureType = 'expense' | 'task';

export interface ParsedExpense {
  type: 'expense';
  title: string;
  amount: number;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  notes?: string;
  date: string; // YYYY-MM-DD
  tag?: string;
  rawInput: string;
}

export interface ParsedTask {
  type: 'task';
  title: string;
  dateCategory: TaskDateCategory;
  dateLabel: string;
  priority: PriorityType;
  tags: string[];
  amount?: number; // Optional bill ₹ amount
  rawInput: string;
}

export type ParsedQuickCapture = ParsedExpense | ParsedTask;

// Specific category keywords and tags
const KEYWORD_CATEGORY_MAP: { category: ExpenseCategory; keywords: string[] }[] = [
  {
    category: 'Enjoyment',
    keywords: [
      'enjoy', 'movie', 'cinema', 'outing', 'fun', 'party', 'game', 'gaming',
      'netflix', 'prime', 'spotify', 'concert', 'club', 'celebration', 'weekend',
    ],
  },
  {
    category: 'Food',
    keywords: [
      'canteen', 'tea', 'coffee', 'chai', 'lunch', 'dinner', 'breakfast', 'snacks',
      'cafe', 'restaurant', 'burger', 'pizza', 'swiggy', 'zomato', 'food', 'biryani',
      'grocery', 'groceries', 'milk', 'vegetables', 'veggies', 'fruits',
      'blinkit', 'zepto', 'instamart', 'supermarket', 'dal', 'rice',
    ],
  },
  {
    category: 'Travel',
    keywords: [
      'auto', 'metro', 'bmtc', 'rapido', 'uber', 'ola', 'cab', 'taxi',
      'bus', 'petrol', 'diesel', 'fuel', 'fare', 'train', 'flight', 'travel',
    ],
  },
  {
    category: 'Bills',
    keywords: [
      'pg', 'rent', 'wifi', 'electricity', 'bill', 'bills', 'recharge', 'water',
      'gas', 'maid', 'maintenance', 'subscription', 'broadband',
    ],
  },
  {
    category: 'Shopping',
    keywords: [
      'hardware', 'components', 'esp32', 'sensor', 'sensors', 'soldering', 'robocraze',
      'amazon', 'flipkart', 'clothes', 'shoes', 'shirt', 'shopping', 'mall', 'electronics',
    ],
  },
  {
    category: 'Health',
    keywords: ['medicine', 'pharmacy', 'doctor', 'hospital', 'clinic', 'gym', 'fitness', 'meds'],
  },
  {
    category: 'Study',
    keywords: ['book', 'books', 'course', 'tuition', 'exam', 'stationery', 'library'],
  },
];

// College tag mapping for tasks
const COLLEGE_TAG_KEYWORDS = ['gitam', 'lab', 'assignment', 'exam', 'quiz', 'college', 'viva', 'project', 'class'];

/**
 * Cleanly extracts currency amounts:
 * Matches: ₹180, 180rs, 180 rs, rs 180, rs. 180, inr 180, 180 inr, or leading/trailing number
 */
function extractAmount(text: string): { amount: number; matchedText: string } | null {
  const currencyRegex = /(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:₹|rs\.?|inr)/i;
  const match = text.match(currencyRegex);
  if (match) {
    const rawVal = match[1] || match[2];
    const amount = parseFloat(rawVal);
    if (!isNaN(amount) && amount > 0) {
      return { amount, matchedText: match[0] };
    }
  }

  // Standalone number if followed/preceded by spend words
  const spendWords = [
    'auto', 'metro', 'chai', 'tea', 'coffee', 'lunch', 'dinner', 'food', 'snacks',
    'cab', 'uber', 'rapido', 'grocery', 'milk', 'movie', 'outing', 'enjoy', 'bmtc',
  ];
  const numRegex = /\b(\d+(?:\.\d+)?)\b/;
  const numMatch = text.match(numRegex);
  if (numMatch) {
    const amount = parseFloat(numMatch[1]);
    const lower = text.toLowerCase();
    const hasSpendWord = spendWords.some((w) => lower.includes(w));
    if (hasSpendWord && !isNaN(amount) && amount > 0) {
      return { amount, matchedText: numMatch[0] };
    }
  }

  return null;
}

/**
 * Extracts payment method: upi, cash, card, netbanking
 */
function extractPaymentMethod(text: string): { method: PaymentMethod; matchedText?: string } {
  const lower = text.toLowerCase();
  if (/\b(cash)\b/.test(lower)) {
    return { method: 'Cash', matchedText: 'cash' };
  }
  if (/\b(card|credit|debit)\b/.test(lower)) {
    return { method: 'Card', matchedText: 'card' };
  }
  if (/\b(netbanking|net\s*banking)\b/.test(lower)) {
    return { method: 'NetBanking', matchedText: 'netbanking' };
  }
  if (/\b(upi|gpay|phonepe|paytm)\b/.test(lower)) {
    return { method: 'UPI', matchedText: 'upi' };
  }
  return { method: 'UPI' };
}

/**
 * Detects Category and Tag from text or hashtags
 */
function extractCategoryAndTag(text: string): { category: ExpenseCategory; tag?: string } {
  const lower = text.toLowerCase();

  for (const group of KEYWORD_CATEGORY_MAP) {
    for (const kw of group.keywords) {
      const tagPattern = new RegExp(`(#${kw}|\\b${kw}\\b)`, 'i');
      if (tagPattern.test(lower)) {
        return {
          category: group.category,
          tag: kw.startsWith('#') ? kw : `#${kw}`,
        };
      }
    }
  }

  return { category: 'Other' };
}

/**
 * Extracts hashtags: e.g. #college, #bills, #gitam
 */
function extractHashtags(text: string): string[] {
  const matches = text.match(/#[a-zA-Z0-9_-]+/g);
  return matches ? matches.map((m) => m.toLowerCase()) : [];
}

/**
 * Extracts priority markers: !high, !med, !low
 */
function extractPriority(text: string): { priority: PriorityType; matchedText?: string } {
  const lower = text.toLowerCase();
  if (/!(high|urgent|p1)\b/.test(lower)) {
    const m = text.match(/!(high|urgent|p1)\b/i);
    return { priority: 'high', matchedText: m ? m[0] : undefined };
  }
  if (/!(low|p3)\b/.test(lower)) {
    const m = text.match(/!(low|p3)\b/i);
    return { priority: 'low', matchedText: m ? m[0] : undefined };
  }
  if (/!(med|medium|normal|p2)\b/.test(lower)) {
    const m = text.match(/!(med|medium|normal|p2)\b/i);
    return { priority: 'normal', matchedText: m ? m[0] : undefined };
  }
  return { priority: 'normal' };
}

/**
 * Extracts due date shortcut: today, tomorrow
 */
function extractDueDate(text: string): {
  dateCategory: TaskDateCategory;
  dateLabel: string;
  matchedText?: string;
} {
  const lower = text.toLowerCase();
  if (/\b(tomorrow|tmrw)\b/.test(lower)) {
    const m = text.match(/\b(tomorrow|tmrw)\b/i);
    return { dateCategory: 'upcoming', dateLabel: 'Tomorrow', matchedText: m ? m[0] : undefined };
  }
  if (/\b(today)\b/.test(lower)) {
    const m = text.match(/\b(today)\b/i);
    return { dateCategory: 'today', dateLabel: 'Today', matchedText: m ? m[0] : undefined };
  }
  return { dateCategory: 'today', dateLabel: 'Today' };
}

/**
 * Main Quick Capture Parser
 */
export function parseQuickCapture(
  rawInput: string,
  forcedType?: QuickCaptureType
): ParsedQuickCapture | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  const amountInfo = extractAmount(trimmed);

  const hasTaskPriority = /!(high|urgent|med|medium|normal|low|p1|p2|p3)\b/i.test(trimmed);
  const hasTomorrow = /\b(tomorrow|tmrw)\b/i.test(trimmed);
  const startsWithTaskAction = /^(pay|call|meet|submit|complete|finish|study|prepare|remind|todo:?|task:?)\b/i.test(trimmed);
  const hasCollegeWord = COLLEGE_TAG_KEYWORDS.some((kw) => lower.includes(kw));

  let type: QuickCaptureType = 'task';

  if (forcedType) {
    type = forcedType;
  } else {
    if (hasTaskPriority || hasTomorrow || startsWithTaskAction || hasCollegeWord) {
      type = 'task';
    } else if (amountInfo) {
      type = 'expense';
    } else {
      type = 'task';
    }
  }

  // --- PARSE AS EXPENSE ---
  if (type === 'expense') {
    const amount = amountInfo ? amountInfo.amount : 0;
    const { method: paymentMethod, matchedText: payMatch } = extractPaymentMethod(trimmed);
    const { category, tag } = extractCategoryAndTag(trimmed);

    let cleanTitle = trimmed;
    if (amountInfo?.matchedText) {
      cleanTitle = cleanTitle.replace(amountInfo.matchedText, '');
    }
    if (payMatch) {
      cleanTitle = cleanTitle.replace(new RegExp(`\\b${payMatch}\\b`, 'gi'), '');
    }
    cleanTitle = cleanTitle.replace(/#[a-zA-Z0-9_-]+/g, '');
    cleanTitle = cleanTitle.replace(/\s+/g, ' ').trim();

    if (!cleanTitle) {
      cleanTitle = category !== 'Other' ? category : 'Expense';
    } else {
      cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
    }

    const todayDate = getLocalDateString();

    const parsedExpense: ParsedExpense = {
      type: 'expense',
      title: cleanTitle,
      amount,
      category: normalizeCategory(category),
      paymentMethod,
      date: todayDate,
      tag,
      rawInput: trimmed,
    };

    return parsedExpense;
  }

  // --- PARSE AS TASK ---
  const { priority, matchedText: priorityMatch } = extractPriority(trimmed);
  const { dateCategory, dateLabel, matchedText: dateMatch } = extractDueDate(trimmed);
  const hashtags = extractHashtags(trimmed);

  if (hasCollegeWord && !hashtags.includes('#college')) {
    hashtags.push('#college');
  }

  const billAmount = amountInfo ? amountInfo.amount : undefined;

  let cleanTitle = trimmed;
  if (priorityMatch) {
    cleanTitle = cleanTitle.replace(priorityMatch, '');
  }
  if (dateMatch) {
    cleanTitle = cleanTitle.replace(new RegExp(`\\b${dateMatch}\\b`, 'gi'), '');
  }
  if (amountInfo?.matchedText) {
    cleanTitle = cleanTitle.replace(amountInfo.matchedText, '');
  }
  cleanTitle = cleanTitle.replace(/#[a-zA-Z0-9_-]+/g, '');
  cleanTitle = cleanTitle.replace(/^(todo|task):\s*/i, '');
  cleanTitle = cleanTitle.replace(/\s+/g, ' ').trim();

  if (!cleanTitle) {
    cleanTitle = 'New Task';
  } else {
    cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
  }

  const parsedTask: ParsedTask = {
    type: 'task',
    title: cleanTitle,
    dateCategory,
    dateLabel,
    priority,
    tags: hashtags,
    amount: billAmount,
    rawInput: trimmed,
  };

  return parsedTask;
}
