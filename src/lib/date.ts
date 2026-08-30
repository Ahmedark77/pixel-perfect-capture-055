export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Reference doc mapping: Tue/Wed/Thu = Office, Fri/Sat = WFH, Sun/Mon = Weekend
export function scheduleTypeFor(date: Date = new Date()): "Office" | "WFH" | "Weekend" {
  const d = date.getDay(); // 0=Sun..6=Sat
  if (d === 2 || d === 3 || d === 4) return "Office";
  if (d === 5 || d === 6) return "WFH";
  return "Weekend";
}

export function formatLongDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
