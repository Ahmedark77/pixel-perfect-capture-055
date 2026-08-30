import { getItem } from "@/lib/store";

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Date key `i` days ago (0 = today). */
export function keyDaysAgo(i: number): string {
  const d = new Date();
  d.setDate(d.getDate() - i);
  return dateKey(d);
}

export type Hist = {
  /** today's entry counts as done */
  doneToday: boolean;
  /** consecutive done days ending today (or yesterday when today isn't done yet) */
  streak: number;
  /** longest consecutive run inside the window */
  bestStreak: number;
  /** done days inside the window */
  doneDays: number;
  /** days inside the window that were not done (excluding today) */
  missedDays: number;
  /** days since the last done day (0 = today, null = never) */
  daysSince: number | null;
  /** 0..1 completion rate across the window */
  rate: number;
  window: number;
};

const EMPTY: Hist = {
  doneToday: false,
  streak: 0,
  bestStreak: 0,
  doneDays: 0,
  missedDays: 0,
  daysSince: null,
  rate: 0,
  window: 0,
};

/**
 * Walk daily localStorage entries stored as `${prefix}${dateKey}` and derive
 * streaks / missed days from a done-predicate.
 */
export function historyStats<T>(
  prefix: string,
  isDone: (value: T | null) => boolean,
  window = 30,
): Hist {
  if (typeof globalThis.window === "undefined") return { ...EMPTY, window: 0 };
  const flags: boolean[] = [];
  for (let i = 0; i < window; i++) {
    const raw = getItem<T | null>(`${prefix}${keyDaysAgo(i)}`, null);
    flags.push(isDone(raw));
  }

  const doneToday = flags[0];
  let streak = 0;
  const start = doneToday ? 0 : 1;
  for (let i = start; i < flags.length; i++) {
    if (flags[i]) streak++;
    else break;
  }

  let best = 0;
  let run = 0;
  for (const f of flags) {
    if (f) {
      run++;
      best = Math.max(best, run);
    } else run = 0;
  }

  const doneDays = flags.filter(Boolean).length;
  const missedDays = flags.slice(1).filter((f) => !f).length;
  const idx = flags.findIndex(Boolean);

  return {
    doneToday,
    streak,
    bestStreak: best,
    doneDays,
    missedDays,
    daysSince: idx === -1 ? null : idx,
    rate: doneDays / flags.length,
    window: flags.length,
  };
}

/** Sum a numeric field across the last `window` days. */
export function historySum<T>(
  prefix: string,
  pick: (value: T | null) => number,
  window = 30,
): number {
  let total = 0;
  for (let i = 0; i < window; i++) {
    total += pick(getItem<T | null>(`${prefix}${keyDaysAgo(i)}`, null)) || 0;
  }
  return total;
}

/** Per-day numeric series (oldest → newest) for sparkline-style bars. */
export function historySeries<T>(
  prefix: string,
  pick: (value: T | null) => number,
  window = 14,
): number[] {
  const out: number[] = [];
  for (let i = window - 1; i >= 0; i--) {
    out.push(pick(getItem<T | null>(`${prefix}${keyDaysAgo(i)}`, null)) || 0);
  }
  return out;
}
