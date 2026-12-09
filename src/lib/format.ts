const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-08" -> "Aug 2026" */
export function formatYearMonth(value: string): string {
  const [year, month] = value.split('-').map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}

/** "Aug 2026 – Present", or "Apr – Jun 2024" when both ends share a year. */
export function formatRange(start: string, end?: string): string {
  if (!end) return `${formatYearMonth(start)} – Present`;
  const [sy] = start.split('-');
  const [ey] = end.split('-');
  if (sy === ey) return `${formatYearMonth(start).split(' ')[0]} – ${formatYearMonth(end)}`;
  return `${formatYearMonth(start)} – ${formatYearMonth(end)}`;
}

/** Date -> "2027-01-15" (UTC, so content dates never shift by timezone). */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
