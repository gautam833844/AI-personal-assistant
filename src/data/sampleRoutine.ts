import { DailyRoutineState, RoutineItem, RoutinePeriod } from '../types/routine';

export const INITIAL_DAILY_ROUTINE_ITEMS: RoutineItem[] = [
  // MORNING ROUTINE
  {
    id: 'routine_m1',
    title: 'Wake up',
    period: 'morning',
    startHour: 7,
    startMinute: 0,
    endHour: 7,
    endMinute: 0,
    timeRangeLabel: '07:00 AM',
    enabled: true,
  },
  {
    id: 'routine_m2',
    title: 'Freshen up',
    period: 'morning',
    startHour: 7,
    startMinute: 0,
    endHour: 7,
    endMinute: 30,
    timeRangeLabel: '07:00 AM - 07:30 AM',
    enabled: true,
  },
  {
    id: 'routine_m3',
    title: 'Gym',
    period: 'morning',
    startHour: 7,
    startMinute: 30,
    endHour: 8,
    endMinute: 30,
    timeRangeLabel: '07:30 AM - 08:30 AM',
    enabled: true,
  },
  {
    id: 'routine_m4',
    title: 'Shower and breakfast',
    period: 'morning',
    startHour: 8,
    startMinute: 30,
    endHour: 9,
    endMinute: 0,
    timeRangeLabel: '08:30 AM - 09:00 AM',
    enabled: true,
  },
  {
    id: 'routine_m5',
    title: 'Python',
    period: 'morning',
    startHour: 9,
    startMinute: 0,
    endHour: 10,
    endMinute: 30,
    timeRangeLabel: '09:00 AM - 10:30 AM',
    enabled: true,
  },
  {
    id: 'routine_m6',
    title: 'Break',
    period: 'morning',
    startHour: 10,
    startMinute: 30,
    endHour: 10,
    endMinute: 45,
    timeRangeLabel: '10:30 AM - 10:45 AM',
    enabled: true,
  },
  {
    id: 'routine_m7',
    title: 'Logic building',
    period: 'morning',
    startHour: 10,
    startMinute: 45,
    endHour: 12,
    endMinute: 0,
    timeRangeLabel: '10:45 AM - 12:00 PM',
    enabled: true,
  },
  {
    id: 'routine_m8',
    title: 'DSA',
    period: 'morning',
    startHour: 12,
    startMinute: 0,
    endHour: 13,
    endMinute: 0,
    timeRangeLabel: '12:00 PM - 01:00 PM',
    enabled: true,
  },

  // AFTERNOON ROUTINE
  {
    id: 'routine_a1',
    title: 'Lunch',
    period: 'afternoon',
    startHour: 13,
    startMinute: 0,
    endHour: 13,
    endMinute: 30,
    timeRangeLabel: '01:00 PM - 01:30 PM',
    enabled: true,
  },
  {
    id: 'routine_a2',
    title: 'Power nap',
    period: 'afternoon',
    startHour: 13,
    startMinute: 30,
    endHour: 14,
    endMinute: 0,
    timeRangeLabel: '01:30 PM - 02:00 PM',
    enabled: true,
  },
  {
    id: 'routine_a3',
    title: 'Freshen up',
    period: 'afternoon',
    startHour: 14,
    startMinute: 0,
    endHour: 14,
    endMinute: 30,
    timeRangeLabel: '02:00 PM - 02:30 PM',
    enabled: true,
  },
  {
    id: 'routine_a4',
    title: 'DSA problem solving',
    period: 'afternoon',
    startHour: 14,
    startMinute: 30,
    endHour: 16,
    endMinute: 0,
    timeRangeLabel: '02:30 PM - 04:00 PM',
    enabled: true,
  },
  {
    id: 'routine_a5',
    title: 'Snacks and break',
    period: 'afternoon',
    startHour: 16,
    startMinute: 0,
    endHour: 16,
    endMinute: 30,
    timeRangeLabel: '04:00 PM - 04:30 PM',
    enabled: true,
  },
  {
    id: 'routine_a6',
    title: 'Interview preparation',
    period: 'afternoon',
    startHour: 16,
    startMinute: 30,
    endHour: 17,
    endMinute: 30,
    timeRangeLabel: '04:30 PM - 05:30 PM',
    enabled: true,
  },

  // EVENING ROUTINE
  {
    id: 'routine_e1',
    title: 'Project development',
    period: 'evening',
    startHour: 17,
    startMinute: 30,
    endHour: 18,
    endMinute: 30,
    timeRangeLabel: '05:30 PM - 06:30 PM',
    enabled: true,
  },
  {
    id: 'routine_e2',
    title: 'Job applications',
    period: 'evening',
    startHour: 18,
    startMinute: 30,
    endHour: 19,
    endMinute: 0,
    timeRangeLabel: '06:30 PM - 07:00 PM',
    enabled: true,
  },
  {
    id: 'routine_e3',
    title: 'PC gaming',
    period: 'evening',
    startHour: 19,
    startMinute: 0,
    endHour: 20,
    endMinute: 0,
    timeRangeLabel: '07:00 PM - 08:00 PM',
    enabled: true,
  },
  {
    id: 'routine_e4',
    title: 'Dinner and family',
    period: 'evening',
    startHour: 20,
    startMinute: 0,
    endHour: 21,
    endMinute: 0,
    timeRangeLabel: '08:00 PM - 09:00 PM',
    enabled: true,
  },
  {
    id: 'routine_e5',
    title: 'Revision and planning',
    period: 'evening',
    startHour: 21,
    startMinute: 0,
    endHour: 21,
    endMinute: 30,
    timeRangeLabel: '09:00 PM - 09:30 PM',
    enabled: true,
  },
  {
    id: 'routine_e6',
    title: 'Relax and wind down',
    period: 'evening',
    startHour: 21,
    startMinute: 30,
    endHour: 22,
    endMinute: 30,
    timeRangeLabel: '09:30 PM - 10:30 PM',
    enabled: true,
  },
  {
    id: 'routine_e7',
    title: 'Sleep',
    period: 'evening',
    startHour: 22,
    startMinute: 30,
    endHour: 22,
    endMinute: 30,
    timeRangeLabel: '10:30 PM',
    enabled: true,
  },
];

export const INITIAL_DAILY_ROUTINE: DailyRoutineState = {
  masterMuted: false,
  items: INITIAL_DAILY_ROUTINE_ITEMS,
};

export function formatTime12Hour(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const hStr = String(h12).padStart(2, '0');
  const mStr = String(minute).padStart(2, '0');
  return `${hStr}:${mStr} ${period}`;
}

export function inferRoutinePeriod(hour: number): RoutinePeriod {
  if (hour < 13) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

export function formatRoutineRangeLabel(
  startHour: number,
  startMinute: number,
  endHour?: number,
  endMinute?: number
): string {
  const startLabel = formatTime12Hour(startHour, startMinute);
  if (
    endHour !== undefined &&
    endMinute !== undefined &&
    (endHour !== startHour || endMinute !== startMinute)
  ) {
    return `${startLabel} - ${formatTime12Hour(endHour, endMinute)}`;
  }
  return startLabel;
}

export function sortRoutineItems(items: RoutineItem[]): RoutineItem[] {
  return [...items].sort((a, b) => {
    const aMin = a.startHour * 60 + a.startMinute;
    const bMin = b.startHour * 60 + b.startMinute;
    if (aMin !== bMin) return aMin - bMin;
    const aEnd = (a.endHour ?? a.startHour) * 60 + (a.endMinute ?? a.startMinute);
    const bEnd = (b.endHour ?? b.startHour) * 60 + (b.endMinute ?? b.startMinute);
    return aEnd - bEnd;
  });
}

/**
 * Computes the currently active ("now") and next upcoming ("next") routine blocks based on local clock time.
 */
export function getCurrentAndNextRoutine(
  items: RoutineItem[],
  now: Date = new Date()
): { current: RoutineItem | null; next: RoutineItem | null } {
  if (!items || items.length === 0) {
    return { current: null, next: null };
  }

  const sorted = sortRoutineItems(items);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  let current: RoutineItem | null = null;
  let next: RoutineItem | null = null;

  // Prefer blocks with an active time span (start <= now < end)
  for (const item of sorted) {
    const startMin = item.startHour * 60 + item.startMinute;
    const endMin =
      item.endHour !== undefined && item.endMinute !== undefined
        ? item.endHour * 60 + item.endMinute
        : startMin;

    if (endMin > startMin && nowMinutes >= startMin && nowMinutes < endMin) {
      current = item;
    } else if (!current && startMin === endMin && Math.abs(nowMinutes - startMin) <= 15) {
      current = item;
    }
  }

  // Find the first item starting strictly after nowMinutes (excluding current)
  for (const item of sorted) {
    if (current && item.id === current.id) continue;
    const startMin = item.startHour * 60 + item.startMinute;
    if (startMin > nowMinutes) {
      next = item;
      break;
    }
  }

  // If past the last item of the day (e.g. 11 PM), next wraps around to the first item tomorrow
  if (!next && sorted.length > 0) {
    next = sorted.find((i) => !current || i.id !== current.id) || sorted[0];
  }

  return { current, next };
}
