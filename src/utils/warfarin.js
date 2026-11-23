const MIN_INR = 0.5;
const MAX_INR = 10;
const MIN_TWD = 0;
const MAX_TWD = 70;

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function validateDosingInput(inrValue, twdValue) {
  const inr = toFiniteNumber(inrValue);
  const twd = toFiniteNumber(twdValue);

  if (
    inr === null ||
    twd === null ||
    inr < MIN_INR ||
    inr > MAX_INR ||
    twd < MIN_TWD ||
    twd > MAX_TWD
  ) {
    return null;
  }

  return { inr, twd };
}

export function roundToHalf(value) {
  return Math.round(value * 2) / 2;
}

export function calculateDoseAdjustment(inrValue, twdValue) {
  const input = validateDosingInput(inrValue, twdValue);
  if (!input) return null;

  const { inr, twd } = input;
  let action = 'in-range';
  let newDose1 = twd;
  let newDose2 = twd;
  let targetDose;

  if (inr < 1.5) {
    action = 'low';
    newDose1 = twd * 1.1;
    newDose2 = twd * 1.2;
  } else if (inr < 2) {
    action = 'below-range';
    newDose1 = twd * 1.05;
    newDose2 = twd * 1.1;
  } else if (inr <= 3) {
    action = 'in-range';
  } else if (inr < 4) {
    action = 'slightly-high';
    newDose1 = twd * 0.95;
    newDose2 = twd * 0.9;
  } else if (inr < 5) {
    action = 'high';
    newDose1 = twd * 0.9;
  } else if (inr < 9) {
    action = 'critical';
  } else {
    action = 'severe';
  }

  newDose1 = roundToHalf(newDose1);
  newDose2 = roundToHalf(newDose2);

  if (action === 'low' || action === 'below-range' || action === 'slightly-high') {
    targetDose = action === 'slightly-high' ? newDose2 : newDose1;
  } else if (action === 'high') {
    targetDose = newDose1;
  }

  const hasDoseRange = action === 'low' || action === 'below-range' || action === 'slightly-high';
  return {
    inr,
    twd,
    action,
    newDose1,
    newDose2,
    targetDose,
    minDose: hasDoseRange ? Math.min(newDose1, newDose2) : targetDose,
    maxDose: hasDoseRange ? Math.max(newDose1, newDose2) : targetDose,
    recommendedTWD: action === 'critical' || action === 'severe' ? null : newDose1,
  };
}

export function normalizeTabletsPerDay(value) {
  const number = toFiniteNumber(value);
  if (number === null) return 0.25;
  return Math.round(Math.min(10, Math.max(0.25, number)) * 4) / 4;
}

export function adjustTabletsPerDay(value, delta) {
  return normalizeTabletsPerDay(normalizeTabletsPerDay(value) + delta);
}

export function parseDateInput(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getFullYear() === Number(match[1]) &&
    date.getMonth() === Number(match[2]) - 1 &&
    date.getDate() === Number(match[3])
    ? date
    : null;
}

export function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToToday(days) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return formatDateInput(date);
}

function addCalendarMonths(date, months) {
  const originalDay = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(originalDay, lastDay));
}

export function addFollowUpPeriod(value, period) {
  const date = parseDateInput(value);
  if (!date) return null;

  switch (period) {
    case '1 week': date.setDate(date.getDate() + 7); break;
    case '2 week': date.setDate(date.getDate() + 14); break;
    case '3 week': date.setDate(date.getDate() + 21); break;
    case '1 month': addCalendarMonths(date, 1); break;
    case '3 month': addCalendarMonths(date, 3); break;
    case '6 month': addCalendarMonths(date, 6); break;
    default: return null;
  }

  return formatDateInput(date);
}
