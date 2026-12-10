import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { useEffect, useState } from "react";
import { useStore, todayKey, uid, removeItem } from "@/lib/store";
import { PillToggle, ResetButton, SectionCard } from "@/routes/_authenticated/muslim";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";

export type Hard75Task = { id: string; label: string };
export type Hard75Day = { done?: boolean; checks?: Record<string, boolean> };

const DEFAULT_TASKS: Hard75Task[] = [
  { id: "workout1", label: "Workout 1 (45 min)" },
  { id: "workout2", label: "Workout 2 (45 min, outdoors)" },
  { id: "diet", label: "Follow a diet — no cheats, no alcohol" },
  { id: "water", label: "Drink 1 gallon of water" },
  { id: "read", label: "Read 10 pages of non-fiction" },
  { id: "photo", label: "Progress photo" },
];

export const Route = createFileRoute("/_authenticated/hard75")({
  ssr: false,
  head: () => pageHead("75 Hard", "Track daily 75 Hard commitments and challenge progress in The Architect."),
  component: Hard75Page,
});

function Hard75Page() {
  const today = todayKey();
  const [tasks, setTasks] = useStore<Hard75Task[]>("hard75:tasks", DEFAULT_TASKS);
  const [start, setStart] = useStore<string>("hard75:start", today);
  const [day, setDay] = useStore<Hard75Day>(`hard75:${today}`, {});
  const [newLabel, setNewLabel] = useState("");

  const startDate = new Date(start);
  const nowDate = new Date(today);
  const dayNum =
    Math.floor((nowDate.getTime() - startDate.getTime()) / 86400000) + 1;

  const allChecked =
    tasks.length > 0 &&
    tasks.every((t) => day.checks?.[t.id]);
  // Auto-save day.done when all checked
  useEffect(() => {
    if (Boolean(day.done) !== Boolean(allChecked)) setDay((d) => ({ ...d, done: Boolean(allChecked) }));
  }, [allChecked, day.done, setDay]);

  // Count completed days across last 100 days
  const completedDays = countCompleted(start, tasks);

  return (
    <div className="px-5 py-6 space-y-5">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">75 Hard</h1>
          <p className="text-sm text-muted-foreground">
            Day {Math.max(1, dayNum)} of 75 · {completedDays} full days completed
          </p>
        </div>
        <ResetButton onClick={() => removeItem(`hard75:${today}`)} />
      </header>

      <SectionCard title="Progress">
        <div className="flex items-baseline justify-between">
          <span className="font-display text-2xl font-bold">
            {completedDays} / 75 days
          </span>
          <label className="text-xs text-muted-foreground">
            Start date:{" "}
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="ml-1 rounded-md border border-input bg-background px-2 py-1 text-xs"
            />
          </label>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
          <div
            className="h-full bg-primary"
            style={{ width: `${Math.min(100, (completedDays / 75) * 100)}%` }}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Today's checklist"
        right={
          <div className="flex gap-1">
            <input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="New rule"
              onKeyDown={(e) => {
                if (e.key === "Enter" && newLabel.trim()) {
                  setTasks((l) => [...l, { id: uid(), label: newLabel.trim() }]);
                  setNewLabel("");
                }
              }}
              className="w-32 rounded-md border border-input bg-background px-2 py-1 text-xs"
            />
            <button
              onClick={() => {
                if (newLabel.trim()) {
                  setTasks((l) => [...l, { id: uid(), label: newLabel.trim() }]);
                  setNewLabel("");
                }
              }}
              className="rounded-md bg-primary p-1.5 text-primary-foreground"
              aria-label="Add"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        }
      >
        <ul className="space-y-2">
          {tasks.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              checked={!!day.checks?.[t.id]}
              onToggle={() =>
                setDay((d) => ({
                  ...d,
                  checks: { ...(d.checks || {}), [t.id]: !d.checks?.[t.id] },
                }))
              }
              onEdit={(label) =>
                setTasks((l) =>
                  l.map((x) => (x.id === t.id ? { ...x, label } : x)),
                )
              }
              onDelete={() =>
                confirm(`Delete "${t.label}"?`) &&
                setTasks((l) => l.filter((x) => x.id !== t.id))
              }
            />
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          Complete all tasks to save the day. Missing one resets your streak.
        </p>
      </SectionCard>
    </div>
  );
}

function TaskRow({
  task,
  checked,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Hard75Task;
  checked: boolean;
  onToggle: () => void;
  onEdit: (label: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(task.label);

  if (editing) {
    return (
      <li className="flex items-center gap-2 rounded-xl border border-border bg-background p-3">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
        />
        <button
          onClick={() => {
            if (label.trim()) onEdit(label.trim());
            setEditing(false);
          }}
          className="rounded-md bg-primary p-1.5 text-primary-foreground"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            setLabel(task.label);
            setEditing(false);
          }}
          className="rounded-md border border-border p-1.5"
        >
          <X className="h-4 w-4" />
        </button>
      </li>
    );
  }

  return (
    <li
      className={`flex items-center gap-3 rounded-xl border p-3 ${
        checked ? "border-primary bg-primary/10" : "border-border bg-background"
      }`}
    >
      <button
        onClick={onToggle}
        className={`h-6 w-6 shrink-0 rounded-full border-2 ${
          checked ? "border-primary bg-primary" : "border-muted-foreground/40"
        }`}
      />
      <span className="flex-1">{task.label}</span>
      <button
        onClick={() => setEditing(true)}
        className="rounded-md border border-border p-1.5"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        onClick={onDelete}
        className="rounded-md border border-border p-1.5 text-destructive"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

function countCompleted(startISO: string, tasks: Hard75Task[]): number {
  if (typeof window === "undefined") return 0;
  const start = new Date(startISO);
  const today = new Date();
  let n = 0;
  const d = new Date(start);
  while (d <= today) {
    const key = `hard75:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const raw = window.localStorage.getItem(key);
    if (raw) {
      try {
        const v = JSON.parse(raw) as Hard75Day;
        if (tasks.length > 0 && tasks.every((t) => v.checks?.[t.id])) n++;
      } catch { /* ignore */ }
    }
    d.setDate(d.getDate() + 1);
  }
  return n;
}
