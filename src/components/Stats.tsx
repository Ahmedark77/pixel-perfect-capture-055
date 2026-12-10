import { AnimatedValue } from "@/components/MetricCard";
import { Activity, ChevronDown } from "lucide-react";
import type { Hist } from "@/lib/stats";
import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "primary" | "good" | "bad";
}) {
  const color =
    tone === "good"
      ? "text-success"
      : tone === "bad"
        ? "text-destructive"
        : tone === "primary"
          ? "text-primary"
          : "text-foreground";
  return (
    <div className="stat-tile min-w-0 rounded-xl border border-border bg-background p-2.5 text-center md:p-4 md:text-left">
      <div className="flex items-center justify-center gap-2 truncate text-[10px] uppercase tracking-wider text-muted-foreground md:justify-between">
        {label}<Activity className="hidden size-3.5 shrink-0 text-primary md:block" />
      </div>
      <div className={cn("mt-0.5 font-display text-lg font-bold tabular-nums", color)}>
        <span className="md:hidden">{value}</span><span className="hidden md:inline" aria-hidden="true"><AnimatedValue value={value} /></span><span className="sr-only hidden md:inline">{value}</span>
      </div>
      {sub && <div className="truncate text-[10px] text-muted-foreground">{sub}</div>}
      <details className="stat-details mt-3 hidden border-t border-border pt-2 md:block"><summary className="flex cursor-pointer list-none items-center justify-between text-[10px] text-muted-foreground">Metric details<ChevronDown className="size-3" /></summary><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{label}: {value}{sub ? ` · ${sub}` : ""}. Based on your saved tracker records.</p></details>
    </div>
  );
}

export function GoalBar({
  label,
  detail,
  pct,
}: {
  label: string;
  detail: string;
  pct: number;
}) {
  const p = Math.round(Math.max(0, Math.min(1, pct)) * 100);
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="min-w-0 truncate font-medium">{label}</span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{detail}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}

/** 4-tile streak recap driven by `historyStats`. */
export function StreakStats({ hist, unitLabel = "day" }: { hist: Hist; unitLabel?: string }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <StatTile
        label="Today"
        value={hist.doneToday ? "Done" : "Not yet"}
        tone={hist.doneToday ? "good" : "bad"}
      />
      <StatTile label="Streak" value={`${hist.streak}${unitLabel === "day" ? "d" : ""}`} sub={`best ${hist.bestStreak}d`} tone="primary" />
      <StatTile
        label={`Missed (${hist.window}d)`}
        value={String(hist.missedDays)}
        tone={hist.missedDays > 0 ? "bad" : "good"}
      />
      <StatTile
        label="Last done"
        value={
          hist.daysSince === null
            ? "—"
            : hist.daysSince === 0
              ? "Today"
              : `${hist.daysSince}d ago`
        }
        sub={`${Math.round(hist.rate * 100)}% rate`}
      />
    </div>
  );
}

export function Sparkline({ values, goal }: { values: number[]; goal?: number }) {
  const max = Math.max(goal || 0, ...values, 1);
  return (
    <div className="flex h-12 items-end gap-1">
      {values.map((v, i) => (
        <div
          key={i}
          className={cn(
            "flex-1 rounded-sm transition-all",
            goal && v >= goal ? "bg-primary" : "bg-primary/35",
          )}
          style={{ height: `${Math.max(4, (v / max) * 100)}%` }}
          title={String(v)}
        />
      ))}
    </div>
  );
}
