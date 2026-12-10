import { MetricCard } from "@/components/MetricCard";
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { useState } from "react";
import { useStore, todayKey, uid, removeItem } from "@/lib/store";
import {
  PillToggle,
  ResetButton,
  SectionCard,
} from "@/routes/_authenticated/muslim";
import { Plus, Trash2, Pencil, Check, X, Trophy, Flame, Dumbbell, Moon } from "lucide-react";

type ProgramTask = { id: string; label: string };
type ProgramDay = { checks?: Record<string, boolean>; done?: boolean };

type ProgramDef = {
  id: string;
  name: string;
  duration: number;
  icon: React.ReactNode;
  blurb: string;
  defaultTasks: ProgramTask[];
};

const PROGRAMS: ProgramDef[] = [
  {
    id: "hard75",
    name: "75 Hard",
    duration: 75,
    icon: <Flame className="h-4 w-4" />,
    blurb: "Two workouts, diet, 1 gal water, 10 pages, progress photo — no compromise.",
    defaultTasks: [
      { id: "workout1", label: "Workout 1 (45 min)" },
      { id: "workout2", label: "Workout 2 (45 min, outdoors)" },
      { id: "diet", label: "Follow a diet — no cheats, no alcohol" },
      { id: "water", label: "Drink 1 gallon of water" },
      { id: "read", label: "Read 10 pages of non-fiction" },
      { id: "photo", label: "Progress photo" },
    ],
  },
  {
    id: "ironman30",
    name: "Iron Man 30",
    duration: 30,
    icon: <Dumbbell className="h-4 w-4" />,
    blurb: "30 days of daily strength, cardio, cold shower, mobility, no sugar.",
    defaultTasks: [
      { id: "strength", label: "Strength workout (45 min)" },
      { id: "cardio", label: "Cardio (30 min)" },
      { id: "cold", label: "Cold shower" },
      { id: "mobility", label: "10 min mobility / stretch" },
      { id: "nosugar", label: "No refined sugar" },
      { id: "sleep", label: "In bed by 22:30" },
    ],
  },
  {
    id: "ramadan-prep",
    name: "Ramadan Prep 40",
    duration: 40,
    icon: <Moon className="h-4 w-4" />,
    blurb: "40 days to sharpen worship before Ramadan.",
    defaultTasks: [
      { id: "prayers", label: "5 prayers on time" },
      { id: "quran", label: "Read 2 pages of Qur'an" },
      { id: "adhkar", label: "Morning + Evening adhkar" },
      { id: "fast", label: "Fast Monday / Thursday (if applicable)" },
      { id: "sadaqah", label: "Give sadaqah (any amount)" },
    ],
  },
  {
    id: "deep-work-60",
    name: "Deep Work 60",
    duration: 60,
    icon: <Trophy className="h-4 w-4" />,
    blurb: "60 days of 2h deep work, no social media, journal daily.",
    defaultTasks: [
      { id: "deep", label: "2h deep work block" },
      { id: "nosocial", label: "No social media before 18:00" },
      { id: "journal", label: "Journal 5 min" },
      { id: "read", label: "Read 10 pages" },
    ],
  },
];

export const Route = createFileRoute("/_authenticated/programs")({
  ssr: false,
  head: () => pageHead("Programs", "Follow daily challenge programs and track your consistency in The Architect."),
  component: ProgramsPage,
});

function ProgramsPage() {
  const today = todayKey();
  const [activeId, setActiveId] = useStore<string>("programs:active", "hard75");
  const def = PROGRAMS.find((p) => p.id === activeId) ?? PROGRAMS[0];
  const [tasks, setTasks] = useStore<ProgramTask[]>(
    `programs:${def.id}:tasks`,
    def.defaultTasks,
  );
  const [start, setStart] = useStore<string>(`programs:${def.id}:start`, today);
  const [day, setDay] = useStore<ProgramDay>(`programs:${def.id}:${today}`, {});
  const [newLabel, setNewLabel] = useState("");

  const startDate = new Date(start);
  const nowDate = new Date(today);
  const dayNum = Math.floor((nowDate.getTime() - startDate.getTime()) / 86400000) + 1;
  const completedDays = countCompleted(def.id, start, tasks);
  const pct = Math.min(100, (completedDays / def.duration) * 100);

  return (
    <div className="px-5 py-6 space-y-5">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Programs</h1>
          <p className="text-sm text-muted-foreground">
            Structured challenges to sharpen mind & body
          </p>
        </div>
        <ResetButton onClick={() => removeItem(`programs:${def.id}:${today}`)} />
      </header>

      <div className="hidden grid-cols-3 gap-4 md:grid">
        <MetricCard label="Active challenge" value={def.name} featured icon={<span className="text-lg">◈</span>} context={`Started ${start}`} detail="Your selected personal challenge. Switching programs keeps each program's separate saved records." />
        <MetricCard label="Complete days" value={`${completedDays}/${def.duration}`} icon={<span className="text-lg">✓</span>} context="Your challenge history" detail="Days counted complete using the current program task list. Editing the rules can change how earlier checklists are counted." progress={pct} />
        <MetricCard label="Today's checklist" value={`${tasks.filter((task) => day.checks?.[task.id]).length}/${tasks.length}`} icon={<span className="text-lg">▤</span>} context="One day at a time" detail="Checked tasks in today's record for the selected program. Your personal rules remain editable below." />
      </div>
      <SectionCard title="Choose a program">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PROGRAMS.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveId(p.id)}
              className={`text-left rounded-xl border p-3 transition-colors ${
                p.id === activeId
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background hover:bg-accent/40"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                <span className="text-primary">{p.icon}</span>
                {p.name}
                <span className="ml-auto text-xs text-muted-foreground">
                  {p.duration}d
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{p.blurb}</p>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title={`${def.name} · progress`}>
        <div className="flex items-baseline justify-between">
          <span className="font-display text-2xl font-bold">
            {completedDays} / {def.duration} days
          </span>
          <label className="text-xs text-muted-foreground">
            Start:{" "}
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="ml-1 rounded-md border border-input bg-background px-2 py-1 text-xs"
            />
          </label>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Today is day {Math.max(1, dayNum)}. Missing any rule breaks the streak.
        </p>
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
                setTasks((l) => l.map((x) => (x.id === t.id ? { ...x, label } : x)))
              }
              onDelete={() =>
                confirm(`Delete "${t.label}"?`) &&
                setTasks((l) => l.filter((x) => x.id !== t.id))
              }
            />
          ))}
        </ul>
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
  task: ProgramTask;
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

function countCompleted(progId: string, startISO: string, tasks: ProgramTask[]): number {
  if (typeof window === "undefined") return 0;
  const start = new Date(startISO);
  const today = new Date();
  let n = 0;
  const d = new Date(start);
  while (d <= today) {
    const key = `programs:${progId}:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const raw = window.localStorage.getItem(key);
    if (raw) {
      try {
        const v = JSON.parse(raw) as ProgramDay;
        if (tasks.length > 0 && tasks.every((t) => v.checks?.[t.id])) n++;
      } catch {
        /* ignore */
      }
    }
    d.setDate(d.getDate() + 1);
  }
  return n;
}
