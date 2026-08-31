import { useEffect, useMemo, useRef, useState } from "react";
import { useStore, todayKey, uid } from "@/lib/store";
import { SectionCard } from "@/components/SectionCard";
import { NumberInput } from "@/components/NumberInput";
import { StatTile, Sparkline, StreakStats } from "@/components/Stats";
import { historySeries, historyStats, historySum } from "@/lib/stats";
import { cn } from "@/lib/utils";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Timer,
  Target,
  Coffee,
  Brain,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
} from "lucide-react";

export type StudyDay = { minutes: number; focus: string };

export type StudySession = {
  id: string;
  minutes: number;
  label: string;
  at: string; // HH:MM
  mode: "focus" | "manual";
};

type Preset = { id: string; label: string; focus: number; brk: number; long: number; blurb: string };

const PRESETS: Preset[] = [
  { id: "classic", label: "25 / 5", focus: 25, brk: 5, long: 15, blurb: "Classic Pomodoro — great for admin & revision" },
  { id: "long", label: "50 / 10", focus: 50, brk: 10, long: 20, blurb: "Balanced block for reading & problem sets" },
  { id: "deep", label: "90 / 20", focus: 90, brk: 20, long: 30, blurb: "Ultradian deep work — hardest cognitive tasks" },
  { id: "sprint", label: "15 / 3", focus: 15, brk: 3, long: 10, blurb: "Low-friction sprint to beat procrastination" },
];

type Method = { id: string; name: string; icon: string; what: string; how: string[] };

const METHODS: Method[] = [
  {
    id: "deep-work",
    name: "Deep Work",
    icon: "🧠",
    what: "Long, distraction-free blocks on one cognitively demanding task.",
    how: ["Phone in another room", "One task, one tab set", "90 min block, then walk", "Log the output, not the time"],
  },
  {
    id: "333",
    name: "3-3-3 Method",
    icon: "3️⃣",
    what: "3h on the big thing, 3 short tasks, 3 maintenance tasks.",
    how: ["Pick the 3h project first", "List 3 shorter must-dos", "Add 3 maintenance chores", "Nothing else counts today"],
  },
  {
    id: "frog",
    name: "Eat the Frog",
    icon: "🐸",
    what: "Do the hardest, most avoided task first thing.",
    how: ["Name the frog the night before", "Start within 30 min of waking", "No email until it's done"],
  },
  {
    id: "timeblock",
    name: "Time Blocking",
    icon: "🗓️",
    what: "Every hour of the day gets assigned a job in advance.",
    how: ["Block tomorrow tonight", "Add buffer blocks", "Protect one deep block", "Re-block when reality shifts"],
  },
  {
    id: "review",
    name: "Weekly Review",
    icon: "🔁",
    what: "A 30-minute reset that keeps the system honest.",
    how: ["Review last week's logs", "Clear inboxes & notes", "Pick 3 outcomes for next week", "Schedule the deep blocks"],
  },
  {
    id: "feynman",
    name: "Feynman Technique",
    icon: "✍️",
    what: "Learn by explaining the idea simply until the gaps disappear.",
    how: ["Write the concept name", "Explain it plainly", "Find where you stall", "Go back to the source, repeat"],
  },
  {
    id: "spaced",
    name: "Spaced Repetition",
    icon: "📆",
    what: "Review material at growing intervals to lock it into memory.",
    how: ["Review at 1d, 3d, 7d, 21d", "Test yourself, don't reread", "Keep cards atomic"],
  },
  {
    id: "twomin",
    name: "2-Minute Rule",
    icon: "⚡",
    what: "If it takes under two minutes, do it now — or start a hard task for just two minutes.",
    how: ["Clear micro-tasks instantly", "Use it to break inertia", "Momentum does the rest"],
  },
];

function fmt(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function hm(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function StudyWorkspace({
  day,
  setDay,
}: {
  day: StudyDay;
  setDay: (u: StudyDay | ((p: StudyDay) => StudyDay)) => void;
}) {
  const today = todayKey();
  const [goal, setGoal] = useStore<number>("study:goalMinutes", 120);
  const [presetId, setPresetId] = useStore<string>("study:preset", "classic");
  const [custom, setCustom] = useStore<{ focus: number; brk: number }>("study:custom", {
    focus: 40,
    brk: 8,
  });
  const [sessions, setSessions] = useStore<StudySession[]>(`study:sessions:${today}`, []);
  const [method, setMethod] = useStore<string>("study:method", "deep-work");
  const [openMethod, setOpenMethod] = useState<string | null>(null);
  const [intents, setIntents] = useStore<{ id: string; text: string; done?: boolean }[]>(
    `study:intents:${today}`,
    [],
  );
  const [newIntent, setNewIntent] = useState("");

  const preset = PRESETS.find((p) => p.id === presetId);
  const focusMin = preset ? preset.focus : custom.focus;
  const breakMin = preset ? preset.brk : custom.brk;
  const longMin = preset ? preset.long : custom.brk * 2;

  const [phase, setPhase] = useState<"focus" | "break">("focus");
  const [left, setLeft] = useState(focusMin * 60);
  const [running, setRunning] = useState(false);
  const [cycles, setCycles] = useStore<number>(`study:cycles:${today}`, 0);
  const tick = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  // reset timer whenever the block length changes while idle
  useEffect(() => {
    if (!running) {
      setLeft((phase === "focus" ? focusMin : breakMin) * 60);
      elapsedRef.current = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusMin, breakMin, phase]);

  const logMinutes = (mins: number, label: string, mode: StudySession["mode"]) => {
    if (mins <= 0) return;
    setDay((d) => ({ ...d, minutes: (d.minutes || 0) + mins }));
    const now = new Date();
    setSessions((l) => [
      {
        id: uid(),
        minutes: mins,
        label,
        at: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
        mode,
      },
      ...l,
    ]);
  };

  const completeFocus = (minutesDone: number) => {
    logMinutes(minutesDone, day.focus?.trim() || "Focus block", "focus");
    const next = cycles + 1;
    setCycles(next);
    setPhase("break");
    setLeft((next % 4 === 0 ? longMin : breakMin) * 60);
    setRunning(false);
  };

  useEffect(() => {
    if (!running) {
      if (tick.current) window.clearInterval(tick.current);
      tick.current = null;
      return;
    }
    tick.current = window.setInterval(() => {
      elapsedRef.current += 1;
      setLeft((s) => {
        if (s <= 1) {
          window.clearInterval(tick.current!);
          tick.current = null;
          if (phase === "focus") {
            completeFocus(focusMin);
            elapsedRef.current = 0;
          } else {
            setPhase("focus");
            setRunning(false);
            setLeft(focusMin * 60);
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tick.current) window.clearInterval(tick.current);
      tick.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase, focusMin]);

  const total = (phase === "focus" ? focusMin : cycles % 4 === 0 && cycles > 0 ? longMin : breakMin) * 60;
  const progress = total ? 1 - left / total : 0;

  const stopAndLog = () => {
    if (phase === "focus") {
      const mins = Math.round(elapsedRef.current / 60);
      logMinutes(mins, day.focus?.trim() || "Focus block", "focus");
    }
    elapsedRef.current = 0;
    setRunning(false);
    setPhase("focus");
    setLeft(focusMin * 60);
  };

  const studiedHist = historyStats<StudyDay>("study:", (v) => (v?.minutes || 0) > 0);
  const goalHist = historyStats<StudyDay>("study:", (v) => (v?.minutes || 0) >= goal);
  const week = historySum<StudyDay>("study:", (v) => v?.minutes || 0, 7);
  const month = historySum<StudyDay>("study:", (v) => v?.minutes || 0, 30);
  const series = historySeries<StudyDay>("study:", (v) => v?.minutes || 0, 14);

  const goalPct = goal ? Math.min(100, ((day.minutes || 0) / goal) * 100) : 0;
  const activeMethod = useMemo(() => METHODS.find((m) => m.id === method), [method]);

  // ring geometry
  const R = 86;
  const C = 2 * Math.PI * R;

  return (
    <div className="space-y-4">
      {/* ============================ focus cockpit ============================ */}
      <section className="overflow-hidden rounded-3xl border border-border bg-card">
        <div className="border-b border-border/70 bg-[var(--color-navy-2)]/10 px-4 py-3">
          <label className="block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Today's focus
          </label>
          <input
            value={day.focus}
            onChange={(e) => setDay((d) => ({ ...d, focus: e.target.value }))}
            placeholder="What is the one thing you're studying right now?"
            className="mt-1 w-full border-0 bg-transparent p-0 font-display text-lg font-semibold outline-none placeholder:text-muted-foreground/60"
          />
        </div>

        <div className="flex flex-col items-center gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative h-52 w-52 shrink-0">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle cx="100" cy="100" r={R} fill="none" stroke="var(--color-ring-track)" strokeWidth="12" />
              <circle
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke={phase === "focus" ? "var(--color-primary)" : "var(--color-success)"}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C - progress * C}
                style={{ transition: "stroke-dashoffset 900ms linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={cn(
                  "flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest",
                  phase === "focus" ? "text-primary" : "text-success",
                )}
              >
                {phase === "focus" ? <Brain className="h-3 w-3" /> : <Coffee className="h-3 w-3" />}
                {phase === "focus" ? "Focus" : "Break"}
              </span>
              <span className="font-display text-5xl font-bold tabular-nums">{fmt(left)}</span>
              <span className="mt-1 text-[11px] text-muted-foreground">
                Cycle {cycles + (phase === "focus" ? 1 : 0)} · {cycles} done today
              </span>
            </div>
          </div>

          <div className="w-full space-y-3 sm:max-w-xs">
            <div className="flex gap-2">
              <button
                onClick={() => setRunning((r) => !r)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? "Pause" : left === total ? "Start" : "Resume"}
              </button>
              <button
                onClick={stopAndLog}
                aria-label="Stop and log"
                className="rounded-xl border border-border bg-background px-3 py-3 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (phase === "focus") completeFocus(focusMin);
                  else {
                    setPhase("focus");
                    setLeft(focusMin * 60);
                    setRunning(false);
                  }
                }}
                aria-label="Skip phase"
                className="rounded-xl border border-border bg-background px-3 py-3 text-muted-foreground hover:text-foreground"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            <div>
              <div className="flex items-baseline justify-between text-xs text-muted-foreground">
                <span>Daily goal</span>
                <span className="tabular-nums">
                  {day.minutes || 0} / {goal} min
                </span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground">Goal</span>
              <NumberInput
                value={goal}
                onChange={setGoal}
                ariaLabel="Daily study goal in minutes"
                className="w-20 py-1"
              />
              {[60, 120, 180, 240].map((m) => (
                <button
                  key={m}
                  onClick={() => setGoal(m)}
                  className={cn(
                    "rounded-full border px-2 py-0.5",
                    goal === m
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground",
                  )}
                >
                  {m / 60}h
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* presets */}
        <div className="grid grid-cols-2 gap-2 border-t border-border/70 p-3 sm:grid-cols-5">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPresetId(p.id);
                setRunning(false);
                setPhase("focus");
              }}
              title={p.blurb}
              className={cn(
                "rounded-xl border px-2 py-2 text-center transition-colors",
                presetId === p.id
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background hover:bg-accent/40",
              )}
            >
              <div className="font-display text-sm font-bold">{p.label}</div>
              <div className="text-[10px] text-muted-foreground">focus / break</div>
            </button>
          ))}
          <button
            onClick={() => {
              setPresetId("custom");
              setRunning(false);
              setPhase("focus");
            }}
            className={cn(
              "rounded-xl border px-2 py-2 text-center transition-colors",
              presetId === "custom"
                ? "border-primary bg-primary/10"
                : "border-border bg-background hover:bg-accent/40",
            )}
          >
            <div className="font-display text-sm font-bold">Custom</div>
            <div className="text-[10px] text-muted-foreground">
              {custom.focus} / {custom.brk}
            </div>
          </button>
        </div>

        {presetId === "custom" && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 px-3 py-2 text-xs">
            <span className="text-muted-foreground">Focus</span>
            <NumberInput
              value={custom.focus}
              onChange={(v) => setCustom((c) => ({ ...c, focus: Math.max(1, v) }))}
              ariaLabel="Custom focus minutes"
              className="w-20 py-1"
            />
            <span className="text-muted-foreground">Break</span>
            <NumberInput
              value={custom.brk}
              onChange={(v) => setCustom((c) => ({ ...c, brk: Math.max(1, v) }))}
              ariaLabel="Custom break minutes"
              className="w-20 py-1"
            />
            <span className="text-muted-foreground">minutes</span>
          </div>
        )}
        {preset && (
          <p className="border-t border-border/70 px-4 py-2 text-center text-[11px] text-muted-foreground">
            {preset.blurb}
          </p>
        )}
      </section>

      {/* ============================== intentions ============================= */}
      <SectionCard
        title="Study intentions"
        right={
          <span className="text-xs text-muted-foreground tabular-nums">
            {intents.filter((i) => i.done).length}/{intents.length}
          </span>
        }
      >
        <div className="flex gap-2">
          <input
            value={newIntent}
            onChange={(e) => setNewIntent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newIntent.trim()) {
                setIntents((l) => [...l, { id: uid(), text: newIntent.trim() }]);
                setNewIntent("");
              }
            }}
            placeholder="e.g. Finish transformer chapter + 10 exercises"
            className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={() => {
              if (newIntent.trim()) {
                setIntents((l) => [...l, { id: uid(), text: newIntent.trim() }]);
                setNewIntent("");
              }
            }}
            className="rounded-lg bg-primary px-3 text-primary-foreground"
            aria-label="Add intention"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        {intents.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Set 1–3 outcomes before you start the timer. Outcomes beat hours.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {intents.map((i) => (
              <li
                key={i.id}
                className={cn(
                  "flex items-center gap-2 rounded-lg border p-2 text-sm",
                  i.done ? "border-primary/50 bg-primary/10" : "border-border bg-background",
                )}
              >
                <button
                  onClick={() =>
                    setIntents((l) => l.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))
                  }
                  className={i.done ? "text-primary" : "text-muted-foreground"}
                  aria-label="Toggle"
                >
                  {i.done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                </button>
                <span className={cn("min-w-0 flex-1", i.done && "line-through opacity-60")}>
                  {i.text}
                </span>
                <button
                  onClick={() => setIntents((l) => l.filter((x) => x.id !== i.id))}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* ============================== today's log ============================ */}
      <SectionCard
        title="Session log"
        right={
          <span className="text-xs text-muted-foreground tabular-nums">{hm(day.minutes || 0)}</span>
        }
      >
        <ManualLog onLog={(m, label) => logMinutes(m, label || "Manual entry", "manual")} />
        {sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No sessions logged yet today — start a block above.
          </p>
        ) : (
          <ul className="divide-y divide-border/70">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2 text-sm">
                <Timer
                  className={cn("h-4 w-4 shrink-0", s.mode === "focus" ? "text-primary" : "text-muted-foreground")}
                />
                <span className="min-w-0 flex-1 truncate">{s.label}</span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{s.at}</span>
                <span className="w-14 shrink-0 text-right font-display font-semibold tabular-nums">
                  {s.minutes}m
                </span>
                <button
                  onClick={() => {
                    setSessions((l) => l.filter((x) => x.id !== s.id));
                    setDay((d) => ({ ...d, minutes: Math.max(0, (d.minutes || 0) - s.minutes) }));
                  }}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Remove session"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* ============================== methods =============================== */}
      <SectionCard
        title="Time-management methods"
        right={
          <span className="flex items-center gap-1 text-xs text-primary">
            <Target className="h-3 w-3" /> {activeMethod?.name}
          </span>
        }
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {METHODS.map((m) => (
            <button
              key={m.id}
              onClick={() => setOpenMethod((o) => (o === m.id ? null : m.id))}
              className={cn(
                "rounded-xl border p-2.5 text-left transition-colors",
                method === m.id
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background hover:bg-accent/40",
              )}
            >
              <div className="text-base leading-none">{m.icon}</div>
              <div className="mt-1.5 text-xs font-semibold leading-tight">{m.name}</div>
            </button>
          ))}
        </div>

        {openMethod && (
          <div className="rounded-xl border border-border bg-background p-3">
            {(() => {
              const m = METHODS.find((x) => x.id === openMethod)!;
              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-semibold">
                        {m.icon} {m.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">{m.what}</p>
                    </div>
                    <button
                      onClick={() => setMethod(m.id)}
                      className={cn(
                        "shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold",
                        method === m.id
                          ? "border border-primary text-primary"
                          : "bg-primary text-primary-foreground",
                      )}
                    >
                      {method === m.id ? "Applied" : "Apply today"}
                    </button>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-foreground/85">
                    {m.how.map((h) => (
                      <li key={h} className="flex gap-2">
                        <span className="text-primary">—</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </>
              );
            })()}
          </div>
        )}
      </SectionCard>

      {/* ================================ stats =============================== */}
      <SectionCard title="Focus stats">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile
            label="Today"
            value={hm(day.minutes || 0)}
            sub={`${cycles} cycles`}
            tone={studiedHist.doneToday ? "good" : "bad"}
          />
          <StatTile
            label="Days without"
            value={studiedHist.daysSince === null ? "30d+" : `${studiedHist.daysSince}d`}
            tone={(studiedHist.daysSince ?? 99) > 1 ? "bad" : "good"}
          />
          <StatTile label="This week" value={hm(week)} tone="primary" />
          <StatTile label="This month" value={hm(month)} tone="primary" />
        </div>
        <div className="pt-1">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Goal hit ({goal} min/day)
          </p>
          <StreakStats hist={goalHist} />
        </div>
        <div className="pt-1">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Last 14 days
          </p>
          <Sparkline values={series} goal={goal} />
        </div>
      </SectionCard>
    </div>
  );
}

function ManualLog({ onLog }: { onLog: (mins: number, label: string) => void }) {
  const [mins, setMins] = useState(30);
  const [label, setLabel] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-2 text-sm">
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Offline session…"
        className="min-w-[120px] flex-1 rounded-lg border border-input bg-background px-2 py-1.5 text-sm"
      />
      <NumberInput value={mins} onChange={setMins} ariaLabel="Minutes studied" className="w-20 py-1" />
      <span className="text-muted-foreground">min</span>
      <button
        onClick={() => {
          if (mins > 0) {
            onLog(mins, label.trim());
            setLabel("");
          }
        }}
        className="rounded-lg bg-primary px-3 py-1.5 text-primary-foreground"
      >
        Log
      </button>
    </div>
  );
}
