import { CurrencyCode } from '../types';

const MONTHS_MS = [
  'Jan',
  'Feb',
  'Mac',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ogos',
  'Sep',
  'Okt',
  'Nov',
  'Dis',
];

const MONTHS_FULL_MS = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
];

export function formatCurrency(amount: number, currency: CurrencyCode = 'MYR'): string {
  const prefix = currency === 'MYR' ? 'RM ' : currency === 'SGD' ? 'S$ ' : 'US$ ';
  return (
    prefix +
    Number(amount || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatDateShortMS(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  return `${d} ${MONTHS_MS[m - 1] ?? ''}`;
}

export function formatDateLongMS(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  return `${String(d).padStart(2, '0')} ${MONTHS_MS[m - 1] ?? ''} ${y}`;
}

export function formatMonthYearMS(dateISO: string): string {
  const [y, m] = dateISO.split('-').map(Number);
  if (!y || !m) return 'Disember 2026';
  return `${MONTHS_FULL_MS[m - 1] ?? 'Disember'} ${y}`;
}

export function formatMonthShortYearMS(monthPrefix: string): string {
  const [y, m] = monthPrefix.split('-').map(Number);
  if (!y || !m) return 'Dis 2026';
  return `${MONTHS_MS[m - 1] ?? 'Dis'} ${y}`;
}

export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousMonthPrefix(monthPrefix: string): string {
  const [y, m] = monthPrefix.split('-').map(Number);
  if (!y || !m) return '2026-11';
  const dt = new Date(y, m - 2, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export function daysRemainingFromToday(expiryISO: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${expiryISO}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function addMonthsToISO(dateISO: string, months: number): string {
  const [y0, m0, d0] = dateISO.split('-').map(Number);
  if (!y0 || !m0 || !d0) return dateISO;
  const targetFirst = new Date(y0, m0 - 1 + months, 1);
  const lastDayOfTargetMonth = new Date(
    targetFirst.getFullYear(),
    targetFirst.getMonth() + 1,
    0
  ).getDate();
  const clampedDay = Math.min(d0, lastDayOfTargetMonth);
  const y = targetFirst.getFullYear();
  const m = String(targetFirst.getMonth() + 1).padStart(2, '0');
  const d = String(clampedDay).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWarrantyStatus(
  expiryISO: string
): 'aktif' | 'akan-tamat' | 'tamat-tempoh' {
  const days = daysRemainingFromToday(expiryISO);
  if (days < 0) return 'tamat-tempoh';
  if (days <= 30) return 'akan-tamat';
  return 'aktif';
}
