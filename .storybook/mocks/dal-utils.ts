import { differenceInYears, parseISO, isValid } from 'date-fns';
import { serviceDay } from '../fixtures';

export const SERVICE_DAY_TIMEZONE = 'America/New_York';
export const getTodayIsoDate = (): string => serviceDay;
export const getServiceDayIso = (): string => serviceDay;

export function ageOn(dateISO: string, dobISO?: string): number | null {
  if (!dobISO) return null;
  const date = parseISO(dateISO);
  const dob = parseISO(dobISO);
  if (!isValid(date) || !isValid(dob)) return null;
  const years = differenceInYears(date, dob);
  return Number.isNaN(years) ? null : years;
}

export function normalizeEmail(email?: string): string | undefined {
  return email ? email.toLowerCase().trim() : undefined;
}

export function normalizePhone(phone?: string): string | undefined {
  if (!phone) return undefined;
  return phone.replace(/\D/g, '');
}

export function isActiveValue(v: unknown): boolean {
  return v === true || v === 1 || String(v) === '1' || String(v) === 'true';
}
