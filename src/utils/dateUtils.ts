/**
 * Local timezone-safe date utilities (prevents UTC offset bugs in IST +05:30).
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalMonthString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthYearLabel(monthYear: string): string {
  const [y, m] = monthYear.split('-').map(Number);
  if (!y || !m) return monthYear;
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function shiftMonthYear(monthYear: string, deltaMonths: number): string {
  const [y, m] = monthYear.split('-').map(Number);
  if (!y || !m) return getLocalMonthString();
  const d = new Date(y, m - 1 + deltaMonths, 1);
  return getLocalMonthString(d);
}
