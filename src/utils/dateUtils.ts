import { format, startOfWeek, endOfWeek, addDays, differenceInWeeks, differenceInDays, parseISO, isToday, isBefore, isAfter, addWeeks } from 'date-fns';

export function formatDate(date: string | Date, fmt: string = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function getWeekDates(date: Date): Date[] {
  const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getWeekNumber(startDate: string, currentDate: string): number {
  return differenceInWeeks(parseISO(currentDate), parseISO(startDate)) + 1;
}

export function getDaysUntil(targetDate: string): number {
  return differenceInDays(parseISO(targetDate), new Date());
}

export function isDateToday(date: string): boolean {
  return isToday(parseISO(date));
}

export function isDatePast(date: string): boolean {
  return isBefore(parseISO(date), new Date()) && !isToday(parseISO(date));
}

export function isDateFuture(date: string): boolean {
  return isAfter(parseISO(date), new Date());
}

export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function getDayOfWeekIndex(date: Date): number {
  // 0=Mon, 6=Sun
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

export { addDays, addWeeks, parseISO, startOfWeek, differenceInWeeks };
