import { useMemo, useState } from "react";
import { useStore, getItem, todayKey } from "@/lib/store";
import { SectionCard } from "@/components/SectionCard";
import { Flame, CalendarCheck, Target, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export type HabitLog = Record<string, boolean>;

function keyOf(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function lastDays(n: number): Date[] {
  const out: Date[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    out.push(d);
  }
  return out;
}

/** Done-flags for a habit over the last `window` days (oldest → newest). */
function habitFlags(id: string, window: number): boolean[] {
  return lastDays(window).map((d) => !!getItem<HabitLog>(`habits:${keyOf(d)}`, {})[id]);
}

function streakOf(flags: boolean[]): number {
  let s = 0;
  for (let i = flags.length - 1; i >= 0; i--) {
    if (flags[i]) s++;
    else if (i === flags.length - 1) continue; // today not done yet — keep counting back
    else break;
  }
  return s;
}

/** One toggleable day cell — subscribes to its own day so taps update instantly. */
function DayCell({
  habitId,
  date,
  isToday,
  editable,
}: {
  habitId: string;
  date: Date;
  isToday: boolean;
  editable: boolean;
}) {
  const [log, setLog] = useStore<HabitLog>(`habits:${keyOf(date)}`, {});
  const done = !!log[habitId];
  return (
    <button
      type="button"
      disabled={!editable}
      onClick={() => setLog((l) => ({ ...l, [habitId]: !l[habitId] }))}
      aria-label={`${keyOf(date)} ${done ? "done" : "not done"}`}
      className={cn(
        "aspect-square w-full rounded-md border text-[10px] font-bold transition-all",
        done
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground/50 hover:bg-accent/50",
        isToday && "ring-2 ring-primary/40 ring-offset-1 ring-offset-card",
        !editable && "opacity-40",
      )}
    >
      {done ? "✓" : ""}
    </button>
  );
}

export function HabitTracker({
  habits,
}: {
  habits: { id: string; name: string; category: string }[];
}) {
  const [window, setWindow] = useState<7 | 14 | 30>(7);
  const days = useMemo(() => lastDays(window), [window]);
  const today = todayKey();
  const [todayLog] = useStore<HabitLog>(`habits:${today}`, {});

  const rows = habits.map((h) => {
    const flags = habitFlags(h.id, 30);
    return {
      habit: h,
      streak: streakOf(flags),
      rate: flags.filter(Boolean).length / 30,
      best: flags.reduce(
        (acc, f) => {
          const run = f ? acc.run + 1 : 0;
          return { run, best: Math.max(acc.best, run) };
        },
        { run: 0, best: 0 },
      ).best,
    };
  });

  const doneToday = habits.filter((h) => todayLog[h.id]).length;
  const consistency = rows.length
    ? Math.round((rows.reduce((s, r) => s + r.rate, 0) / rows.length) * 100)
    : 0;
  const bestStreak = rows.reduce((m, r) => Math.max(m, r.streak), 0);
  const perfectDays = days.filter((d) => {
    if (!habits.length) return false;
    const log = getItem<HabitLog>(`habits:${keyOf(d)}`, {});
    return habits.every((h) => log[h.id]);
  }).length;

  if (!habits.length) return null;

  return (
    <SectionCard
      title="Habit tracker"
      right={
        <div className="flex gap-1">
          {([7, 14, 30] as const).map((w) => (
            <button
              key={w}
              onClick={() => setWindow(w)}
              className={cn(
                "rounded-md border px-2 py-1 text-[11px] font-semibold",
                window === w
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground",
              )}
            >
              {w}d
            </button>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-4 gap-2">
        <Stat icon={<CalendarCheck className="h-3 w-3" />} label="Today" value={`${doneToday}/${habits.length}`} />
        <Stat icon={<Flame className="h-3 w-3" />} label="Streak" value={`${bestStreak}d`} />
        <Stat icon={<TrendingUp className="h-3 w-3" />} label="30d rate" value={`${consistency}%`} />
        <Stat icon={<Target className="h-3 w-3" />} label="Perfect" value={`${perfectDays}`} />
      </div>

      <div className="mt-3 overflow-x-auto">
        <div className="min-w-[300px]">
          <div
            className="grid items-center gap-1 pb-1"
            style={{ gridTemplateColumns: `minmax(72px,1fr) repeat(${window}, minmax(0,1fr)) 46px` }}
          >
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Habit</span>
            {days.map((d) => (
              <span
                key={keyOf(d)}
                className="text-center text-[9px] font-semibold uppercase text-muted-foreground"
              >
                {window === 7
                  ? d.toLocaleDateString(undefined, { weekday: "narrow" })
                  : d.getDate()}
              </span>
            ))}
            <span className="text-right text-[10px] uppercase tracking-wider text-muted-foreground">
              Chain
            </span>
          </div>

          <div className="space-y-1">
            {rows.map(({ habit, streak, rate }) => (
              <div
                key={habit.id}
                className="grid items-center gap-1"
                style={{
                  gridTemplateColumns: `minmax(72px,1fr) repeat(${window}, minmax(0,1fr)) 46px`,
                }}
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate text-xs font-medium">{habit.name}</div>
                  <div className="h-1 overflow-hidden rounded-full bg-[var(--ring-track)]">
                    <div className="h-full bg-primary" style={{ width: `${rate * 100}%` }} />
                  </div>
                </div>
                {days.map((d, i) => (
                  <DayCell
                    key={keyOf(d)}
                    habitId={habit.id}
                    date={d}
                    isToday={i === days.length - 1}
                    editable
                  />
                ))}
                <span className="flex items-center justify-end gap-0.5 text-[11px] font-bold tabular-nums text-primary">
                  <Flame className="h-3 w-3" />
                  {streak}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-2 text-[11px] text-muted-foreground">
        Tap any square to mark a habit done — you can fill in missed days too. Chain = current
        streak, the bar under each habit is its 30-day consistency.
      </p>
    </SectionCard>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-2 text-center">
      <div className="flex items-center justify-center gap-1 text-[9px] uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="font-display text-base font-bold tabular-nums">{value}</div>
    </div>
  );
}
