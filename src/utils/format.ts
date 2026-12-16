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

export function daysRemainingFromToday(expiryISO: string): number {
  const today = new Date('2026-12-16T00:00:00');
  const target = new Date(`${expiryISO}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function addMonthsToISO(dateISO: string, months: number): string {
  const dt = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateISO;
  dt.setMonth(dt.getMonth() + months);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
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
