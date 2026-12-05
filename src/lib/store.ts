import { useSyncExternalStore, useCallback } from "react";
import { isAppKey } from "./sync-engine";

let mutationSink: ((key: string, value: unknown, deleted: boolean) => void) | null = null;
export function attachStoreSync(sink: typeof mutationSink) { mutationSink = sink; }
export function applyCloudValue(key: string, value: unknown, deleted: boolean) {
  if (typeof window === "undefined" || !isAppKey(key)) return;
  if (deleted) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, JSON.stringify(value));
  emit();
}
export function appKeys(): string[] {
  if (typeof window === "undefined") return [];
  return Object.keys(window.localStorage).filter(isAppKey);
}
export function clearAppCache() {
  appKeys().forEach((key) => window.localStorage.removeItem(key));
  snapshotCache.clear();
  emit();
}

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw !== null ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota */
  }
  mutationSink?.(key, value, false);
  emit();
}

if (typeof window !== "undefined") {
  // The source tab queues the mutation; mirrored cache events must not re-upload it.
  window.addEventListener("storage", () => emit());
}

// Cache snapshots per (key, initialJSON) so useSyncExternalStore gets a stable reference.
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();
function getSnapshot<T>(key: string, initial: T): T {
  const raw = typeof window === "undefined" ? null : window.localStorage.getItem(key);
  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw) return cached.value as T;
  const value = raw !== null ? (safeParse(raw) as T | undefined) ?? initial : initial;
  snapshotCache.set(key, { raw, value });
  return value;
}
function safeParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function useStore<T>(
  key: string,
  initial: T,
): [T, (updater: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback((cb: () => void) => {
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);
  const value = useSyncExternalStore(
    subscribe,
    () => getSnapshot(key, initial),
    () => initial,
  );
  const set = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const prev = read(key, initial);
      const next =
        typeof updater === "function"
          ? (updater as (p: T) => T)(prev)
          : updater;
      write(key, next);
    },
    [key, initial],
  );
  return [value, set];
}

export function getItem<T>(key: string, fallback: T): T {
  return read(key, fallback);
}
export function setItem<T>(key: string, value: T) {
  write(key, value);
}
export function removeItem(key: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
  mutationSink?.(key, null, true);
  emit();
}
export function removeKeys(prefix: string) {
  if (typeof window === "undefined") return;
  const toDelete: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(prefix)) toDelete.push(k);
  }
  toDelete.forEach((k) => {
    window.localStorage.removeItem(k);
    mutationSink?.(k, null, true);
  });
  emit();
}

export function todayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

// day-of-week helper
export function scheduleTypeToday(): "Office" | "WFH" | "Weekend" {
  const day = new Date().getDay(); // 0 Sun..6 Sat
  if (day === 0 || day === 1) return "Weekend";
  if (day === 5 || day === 6) return "WFH";
  return "Office";
}
