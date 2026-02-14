import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns-jalali";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianNumeral(num: number | string): string {
  return String(num).replace(/[0-9]/g, (d) => persianDigits[parseInt(d)]);
}

export function formatPersianDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr + "T00:00:00");
  return toPersianNumeral(format(date, "yyyy/MM/dd"));
}

/**
 * Get the Saturday-to-Friday week boundaries for a given date.
 * Saturday = start of Persian week.
 */
export function getWeekBounds(referenceDate?: string): {
  start: Date;
  end: Date;
} {
  const ref = referenceDate ? new Date(referenceDate) : new Date();
  const day = ref.getDay(); // 0=Sun, 6=Sat
  // Saturday is day 6 in JS. Calculate offset to previous Saturday.
  const saturdayOffset = day === 6 ? 0 : -(day + 1);
  const start = new Date(ref);
  start.setDate(ref.getDate() + saturdayOffset);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

/**
 * Get array of 7 date strings (YYYY-MM-DD) for the week starting at a Saturday.
 */
export function getWeekDates(referenceDate?: string): string[] {
  const { start } = getWeekBounds(referenceDate);
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push(toISODate(d));
  }
  return dates;
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isSlotInPast(dateStr: string, endHour: number): boolean {
  const now = new Date();
  const slotDate = new Date(dateStr + "T00:00:00");

  if (
    slotDate.getFullYear() < now.getFullYear() ||
    slotDate.getMonth() < now.getMonth() ||
    (slotDate.getMonth() === now.getMonth() &&
      slotDate.getDate() < now.getDate())
  ) {
    return true;
  }

  if (
    slotDate.getFullYear() === now.getFullYear() &&
    slotDate.getMonth() === now.getMonth() &&
    slotDate.getDate() === now.getDate()
  ) {
    return now.getHours() >= endHour;
  }

  return false;
}

export function isToday(dateStr: string): boolean {
  const now = new Date();
  return toISODate(now) === dateStr;
}

export function isCurrentSlot(dateStr: string, startHour: number, endHour: number): boolean {
  if (!isToday(dateStr)) return false;
  const hour = new Date().getHours();
  return hour >= startHour && hour < endHour;
}

export function isWeekend(dayIndex: number): boolean {
  // In Persian week: 5 = Thursday, 6 = Friday
  return dayIndex === 5 || dayIndex === 6;
}
