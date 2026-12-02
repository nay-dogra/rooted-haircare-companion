import type { DayKey, RoutineDayEntry, UserProfile, WeekLogMap } from '../types/rooted';

export const DAY_KEYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const DAY_LABELS: Record<DayKey, { full: string; short: string }> = {
  mon: { full: 'Monday', short: 'Mon' },
  tue: { full: 'Tuesday', short: 'Tue' },
  wed: { full: 'Wednesday', short: 'Wed' },
  thu: { full: 'Thursday', short: 'Thu' },
  fri: { full: 'Friday', short: 'Fri' },
  sat: { full: 'Saturday', short: 'Sat' },
  sun: { full: 'Sunday', short: 'Sun' },
};

export function getTodayDateStr(): string {
  return formatDateInput(new Date());
}

export function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + Math.round(days));
  return formatDateInput(date);
}

export function differenceInDays(targetDateStr: string, baseDateStr: string): number {
  const target = parseLocalDate(targetDateStr);
  const base = parseLocalDate(baseDateStr);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((target.getTime() - base.getTime()) / msPerDay);
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return 'Not set';
  const date = parseLocalDate(dateStr);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = parseLocalDate(dateStr);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function getMondayDateStr(referenceDateStr?: string): string {
  const date = referenceDateStr ? parseLocalDate(referenceDateStr) : parseLocalDate(getTodayDateStr());
  const jsDay = date.getDay(); // 0 (Sun) - 6 (Sat)
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  date.setDate(date.getDate() + diffToMonday);
  return formatDateInput(date);
}

export function getTodayDayKey(): DayKey {
  const jsDay = new Date().getDay();
  const map: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[jsDay];
}

export function createEmptyWeekLog(): WeekLogMap {
  const emptyDay = (): RoutineDayEntry => ({
    completed: false,
    note: '',
    updatedAt: '',
  });
  return {
    mon: emptyDay(),
    tue: emptyDay(),
    wed: emptyDay(),
    thu: emptyDay(),
    fri: emptyDay(),
    sat: emptyDay(),
    sun: emptyDay(),
  };
}

export interface WeekDayMeta {
  key: DayKey;
  fullLabel: string;
  shortLabel: string;
  dateStr: string;
  shortDate: string;
  isToday: boolean;
}

export function getCurrentWeekDays(): WeekDayMeta[] {
  const todayStr = getTodayDateStr();
  const mondayStr = getMondayDateStr(todayStr);

  return DAY_KEYS.map((key, index) => {
    const dateStr = addDaysToDateStr(mondayStr, index);
    return {
      key,
      fullLabel: DAY_LABELS[key].full,
      shortLabel: DAY_LABELS[key].short,
      dateStr,
      shortDate: formatShortDate(dateStr),
      isToday: dateStr === todayStr,
    };
  });
}

export interface BudgetMetrics {
  productPrice: number;
  monthlyBudget: number;
  amountSaved: number;
  amountRemaining: number;
  daysUntilPurchase: number;
  monthsRemaining: number;
  weeksRemaining: number;
  monthlySavingsTarget: number;
  weeklySavingsTarget: number;
  remainingMonthlyBudget: number;
  savingsProgressPct: number;
  clampedProgressPct: number;
  progressMessage: string;
}

export function calculateBudgetMetrics(profile: UserProfile): BudgetMetrics {
  const todayStr = getTodayDateStr();
  const productPrice = Math.max(0, Number(profile.productPrice) || 0);
  const monthlyBudget = Math.max(0, Number(profile.monthlyBudget) || 0);
  const amountSaved = Math.max(0, Number(profile.amountSaved) || 0);

  const daysUntilPurchase = Math.max(0, differenceInDays(profile.desiredNextPurchaseDate, todayStr));
  const monthsRemaining = Math.max(1, daysUntilPurchase / 30);
  const weeksRemaining = Math.max(1, daysUntilPurchase / 7);

  const monthlySavingsTarget = productPrice / monthsRemaining;
  const weeklySavingsTarget = productPrice / weeksRemaining;
  const remainingMonthlyBudget = monthlyBudget - monthlySavingsTarget;
  const amountRemaining = Math.max(0, productPrice - amountSaved);

  const savingsProgressPct =
    productPrice > 0 ? (amountSaved / productPrice) * 100 : amountSaved > 0 ? 100 : 0;
  const clampedProgressPct = Math.min(100, Math.max(0, savingsProgressPct));

  let progressMessage = 'Your savings plan is getting started.';
  if (productPrice > 0 && savingsProgressPct >= 100) {
    progressMessage = "You've reached your replenishment goal.";
  } else if (savingsProgressPct >= 25) {
    progressMessage = "You're making progress towards your next purchase.";
  }

  return {
    productPrice,
    monthlyBudget,
    amountSaved,
    amountRemaining,
    daysUntilPurchase,
    monthsRemaining,
    weeksRemaining,
    monthlySavingsTarget,
    weeklySavingsTarget,
    remainingMonthlyBudget,
    savingsProgressPct,
    clampedProgressPct,
    progressMessage,
  };
}

export interface ReplenishmentMetrics {
  estimatedRunOutDate: string;
  daysRemainingUntilRunOut: number;
  daysSincePurchase: number;
  savingsNeeded: number;
  weeksUntilDesiredPurchase: number;
  daysUntilDesiredPurchase: number;
  suggestedWeeklySavings: number;
}

export function calculateReplenishmentMetrics(profile: UserProfile): ReplenishmentMetrics {
  const todayStr = getTodayDateStr();
  const duration = Math.max(1, Math.round(Number(profile.estimatedDurationDays) || 1));
  const productPrice = Math.max(0, Number(profile.productPrice) || 0);
  const amountSaved = Math.max(0, Number(profile.amountSaved) || 0);

  const estimatedRunOutDate = addDaysToDateStr(profile.purchaseDate, duration);
  const daysRemainingUntilRunOut = differenceInDays(estimatedRunOutDate, todayStr);
  const daysSincePurchase = Math.max(0, differenceInDays(todayStr, profile.purchaseDate));

  const savingsNeeded = Math.max(0, productPrice - amountSaved);
  const daysUntilDesiredPurchase = Math.max(0, differenceInDays(profile.desiredNextPurchaseDate, todayStr));
  const weeksUntilDesiredPurchase = Math.max(1, daysUntilDesiredPurchase / 7);
  const suggestedWeeklySavings = savingsNeeded / weeksUntilDesiredPurchase;

  return {
    estimatedRunOutDate,
    daysRemainingUntilRunOut,
    daysSincePurchase,
    savingsNeeded,
    weeksUntilDesiredPurchase,
    daysUntilDesiredPurchase,
    suggestedWeeklySavings,
  };
}
