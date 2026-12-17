// Hard cap for OpenRouter :free (50 requests/day, reset 00:00 UTC).
// The crew stops calling the model at 45 and continues deterministically.
export const HARD_CAP = 45;
export const MAX_PER_CYCLE = 3;

export function utcDay(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function createQuota(day = utcDay()) {
  return { day, used: 0, cap: HARD_CAP };
}

export function rollQuota(quota, date = new Date()) {
  const day = utcDay(date);
  return quota.day === day ? quota : createQuota(day);
}

export function canSpend(quota, n = 1) {
  return quota.used + n <= quota.cap;
}

export function spend(quota, n = 1) {
  if (!canSpend(quota, n)) {
    throw new Error(`quota hard cap reached (${quota.used}/${quota.cap})`);
  }
  return { ...quota, used: quota.used + n };
}
