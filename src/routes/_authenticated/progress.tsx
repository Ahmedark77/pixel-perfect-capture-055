import { TaskWorkspace } from "@/components/TaskWorkspace";
import { MetricCard } from "@/components/MetricCard";
import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore, todayKey, uid } from "@/lib/store";
import {
  PillToggle,
  ResetButton,
  SectionCard,
} from "@/routes/_authenticated/muslim";
import { Plus, Pencil, Trash2, Check, X, Search, Sparkle, LayoutGrid, Layers, Repeat, NotebookPen, Target, CheckCheck, TrendingUp } from "lucide-react";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";
import { HabitTracker } from "@/components/HabitTracker";
import { SystemsSection } from "@/components/SystemsSection";
import {
  SYSTEMS_KEY,
  logKey,
  systemStats,
  type System,
  type SystemLog,
} from "@/lib/systems";

const CATEGORIES = ["Islamic", "Fitness", "Knowledge", "Personal", "Family", "Skill"] as const;
type Category = (typeof CATEGORIES)[number];

export type Habit = {
  id: string;
  name: string;
  category: Category;
};
export type HabitLog = Record<string, boolean>;

export type Todo = import("@/lib/workspace-insights").WorkspaceTask;
export type Priority = { id: string; text: string; done?: boolean };
export type JournalEntry = { date: string; text: string };

/* ---------------------------------- Skills --------------------------------- */

export const SKILL_CATEGORIES = [
  "Character",
  "Resilience",
  "Soft skills",
  "Endurance",
  "Productivity",
  "Professional skills",
  "Entrepreneurial skills",
  "Communication",
  "Leadership",
  "Mind & focus",
] as const;
export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export type Skill = {
  id: string;
  name: string;
  category: SkillCategory;
  level: number; // 0..100
};

const SKILL_LIBRARY: { name: string; category: SkillCategory }[] = [
  // Character
  { name: "Sincerity (ikhlas)", category: "Character" },
  { name: "Honesty & integrity", category: "Character" },
  { name: "Humility", category: "Character" },
  { name: "Gratitude", category: "Character" },
  { name: "Keeping your word", category: "Character" },
  { name: "Generosity", category: "Character" },
  // Resilience
  { name: "Patience under pressure", category: "Resilience" },
  { name: "Emotional regulation", category: "Resilience" },
  { name: "Bouncing back from failure", category: "Resilience" },
  { name: "Discomfort tolerance", category: "Resilience" },
  { name: "Delayed gratification", category: "Resilience" },
  // Soft skills
  { name: "Active listening", category: "Soft skills" },
  { name: "Empathy", category: "Soft skills" },
  { name: "Conflict resolution", category: "Soft skills" },
  { name: "Teamwork", category: "Soft skills" },
  { name: "Giving feedback", category: "Soft skills" },
  { name: "Networking", category: "Soft skills" },
  // Endurance
  { name: "Cardio base", category: "Endurance" },
  { name: "Strength progression", category: "Endurance" },
  { name: "Mobility & flexibility", category: "Endurance" },
  { name: "Sleep discipline", category: "Endurance" },
  { name: "Fasting endurance", category: "Endurance" },
  // Productivity
  { name: "Deep work blocks", category: "Productivity" },
  { name: "Time blocking", category: "Productivity" },
  { name: "Saying no", category: "Productivity" },
  { name: "Weekly review", category: "Productivity" },
  { name: "Single-tasking", category: "Productivity" },
  { name: "Digital minimalism", category: "Productivity" },
  // Professional
  { name: "Machine learning engineering", category: "Professional skills" },
  { name: "Cloud architecture", category: "Professional skills" },
  { name: "DevOps & automation", category: "Professional skills" },
  { name: "Data modelling", category: "Professional skills" },
  { name: "ERP consulting", category: "Professional skills" },
  { name: "Technical writing", category: "Professional skills" },
  { name: "Stakeholder management", category: "Professional skills" },
  // Entrepreneurial
  { name: "Opportunity spotting", category: "Entrepreneurial skills" },
  { name: "Sales & persuasion", category: "Entrepreneurial skills" },
  { name: "Financial literacy", category: "Entrepreneurial skills" },
  { name: "Marketing fundamentals", category: "Entrepreneurial skills" },
  { name: "Negotiation", category: "Entrepreneurial skills" },
  { name: "Risk taking (calculated)", category: "Entrepreneurial skills" },
  { name: "Building in public", category: "Entrepreneurial skills" },
  // Communication
  { name: "Public speaking", category: "Communication" },
  { name: "Writing clearly", category: "Communication" },
  { name: "Storytelling", category: "Communication" },
  { name: "Arabic fluency", category: "Communication" },
  // Leadership
  { name: "Decision making", category: "Leadership" },
  { name: "Delegation", category: "Leadership" },
  { name: "Mentoring others", category: "Leadership" },
  { name: "Vision setting", category: "Leadership" },
  // Mind & focus
  { name: "Attention span training", category: "Mind & focus" },
  { name: "Memorisation technique", category: "Mind & focus" },
  { name: "Reading speed & retention", category: "Mind & focus" },
  { name: "Reflection & journaling", category: "Mind & focus" },
];

export const Route = createFileRoute("/_authenticated/progress")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { taskView?: string; taskQuery?: string; taskPriority?: string } => ({
    taskView: typeof search["taskView"] === "string" ? search["taskView"] : undefined,
    taskQuery: typeof search["taskQuery"] === "string" ? search["taskQuery"] : undefined,
    taskPriority: typeof search["taskPriority"] === "string" ? search["taskPriority"] : undefined,
  }),
  head: () => pageHead("Progress", "Your private daily workspace for tasks, priorities, habits, skills and compound execution."),
  component: ProgressPage,
});

const TABS: readonly ModuleTab<"Overview" | "Systems" | "Habits" | "Skills" | "Journal">[] = [
  { id: "Overview", label: "Overview", icon: LayoutGrid },
  { id: "Systems", label: "Systems", icon: Layers },
  { id: "Habits", label: "Habits", icon: Repeat },
  { id: "Skills", label: "Skills", icon: Sparkle },
  { id: "Journal", label: "Journal", icon: NotebookPen },
];
type Tab = (typeof TABS)[number]["id"];

function ProgressPage() {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="px-5 py-6 space-y-5">
      <header>
        <h1 className="font-display text-3xl font-bold">Progress</h1>
        <p className="text-sm text-muted-foreground">
          Systems, habits, skills & compound execution
        </p>
      </header>

      <ModuleTabs tabs={TABS} active={tab} onChange={setTab} ariaLabel="Progress sections" />

      {tab === "Overview" && <OverviewSection />}
      {tab === "Systems" && <SystemsSection />}
      {tab === "Habits" && <HabitsSection />}
      {tab === "Skills" && <SkillsSection />}
      {tab === "Journal" && <JournalSection />}
    </div>
  );
}

/* --------------------------------- Overview -------------------------------- */

function OverviewSection() {
  const today = todayKey();
  const [habits] = useStore<Habit[]>("habits:list", []);
  const [log, setLog] = useStore<HabitLog>(`habits:${today}`, {});
  const [prios] = useStore<Priority[]>(`prio:${today}`, []);
  const [todos] = useStore<Todo[]>(`todo:${today}`, []);
  const [entries] = useStore<JournalEntry[]>("journal:list", []);
  const [skills] = useStore<Skill[]>("skills:list", []);
  const journalToday = entries.find((e) => e.date === today);

  const habitsDone = habits.filter((h) => log[h.id]).length;
  const priosDone = prios.filter((p) => p.done).length;
  const todosDone = todos.filter((t) => t.done).length;
  const avgSkill = skills.length
    ? Math.round(skills.reduce((s, k) => s + k.level, 0) / skills.length)
    : 0;

  const dayScore = useMemo(() => {
    const parts = [
      prios.length ? priosDone / prios.length : null,
      todos.length ? todosDone / todos.length : null,
      habits.length ? habitsDone / habits.length : null,
      journalToday ? 1 : 0,
    ].filter((x): x is number => x !== null);
    return parts.length ? Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) : 0;
  }, [prios, todos, habits, priosDone, todosDone, habitsDone, journalToday]);

  return (
    <>
      <div className="hidden grid-cols-2 gap-4 md:grid xl:grid-cols-4">
        <MetricCard label="Day score" value={`${dayScore}%`} featured icon={<TrendingUp className="size-5" />} context="Today's priorities, tasks, habits and journal" detail="Average completion of the lists you've configured today, plus whether you've written a journal entry. Unconfigured lists are excluded; the journal contributes zero until an entry exists." progress={dayScore} />
        <MetricCard label="Priorities completed" value={`${priosDone}/${prios.length}`} icon={<Target className="size-5" />} context="Your five most important wins" detail="Number of checked priorities in today's Top 5 list. No assumed priorities or sample tasks are counted." action={() => document.getElementById("daily-priorities")?.scrollIntoView({ behavior: "smooth", block: "start" })} actionLabel="Set your priorities" />
        <MetricCard label="Tasks completed" value={`${todosDone}/${todos.length}`} icon={<CheckCheck className="size-5" />} context="Organize your work across three stages" detail="Completed tasks in today's list. Board and list views use the same saved tasks and completion flags." action={() => document.getElementById("daily-tasks")?.scrollIntoView({ behavior: "smooth", block: "start" })} actionLabel="Open task workspace" />
        <MetricCard label="Habits today" value={`${habitsDone}/${habits.length}`} icon={<Repeat className="size-5" />} context="Small actions. Consistent progress." detail="Habits checked in today's habit log, divided by the number of habits you've configured." progress={habits.length ? habitsDone / habits.length * 100 : 0} />
      </div>
      {/* Day score */}
      <section className="rounded-2xl border border-border bg-card p-4 md:hidden">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Day score
          </p>
          <span className="font-display text-2xl font-bold tabular-nums">{dayScore}%</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${dayScore}%` }}
          />
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          <MiniStat label="Top 5" value={`${priosDone}/${prios.length || 0}`} />
          <MiniStat label="To-do" value={`${todosDone}/${todos.length}`} />
          <MiniStat label="Habits" value={`${habitsDone}/${habits.length}`} />
          <MiniStat label="Skills" value={`${avgSkill}%`} />
        </div>
      </section>

      <details className="hidden rounded-xl border border-border bg-card/50 p-4 md:block"><summary className="cursor-pointer text-xs font-semibold text-primary">Make this workspace work for you</summary><p className="mt-3 text-xs leading-relaxed text-muted-foreground">Start with your Top 5 priorities, then add tasks below. Move a task to Doing when you begin and Done when you finish. Add habits in the Habits tab, build repeatable actions in Systems, and reflect in Journal. Your records stay personal.</p></details>
      <SystemsPulse />

      <div id="daily-priorities" className="scroll-mt-28"><Top5Section /></div>
      <div id="daily-tasks" className="hidden scroll-mt-28 md:block"><TaskWorkspace /></div>
      <div className="md:hidden"><TodoSection /></div>


      {habits.length > 0 && (
        <SectionCard title={`Habits · ${habitsDone}/${habits.length}`}>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {habits.map((h) => (
              <li key={h.id}>
                <button
                  onClick={() => setLog((l) => ({ ...l, [h.id]: !l[h.id] }))}
                  className={`flex w-full items-center gap-2 rounded-lg border p-2 text-left text-sm ${
                    log[h.id]
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background"
                  }`}
                >
                  <span
                    className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                      log[h.id] ? "border-primary bg-primary" : "border-muted-foreground/40"
                    }`}
                  />
                  <span className="min-w-0 flex-1 truncate">{h.name}</span>
                  <span className="shrink-0 text-[10px] uppercase text-muted-foreground">
                    {h.category}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {skills.length > 0 && (
        <SectionCard title="Skills in progress">
          <ul className="space-y-2">
            {skills.slice(0, 5).map((s) => (
              <li key={s.id}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate font-medium">{s.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {s.level}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
                  <div className="h-full bg-primary" style={{ width: `${s.level}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      <SectionCard title="Today's journal">
        {journalToday ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {journalToday.text}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing written yet — open the Journal tab to reflect on today.
          </p>
        )}
      </SectionCard>
    </>
  );
}

/** Compound-effect pulse: how the user's systems are actually compounding. */
function SystemsPulse() {
  const today = todayKey();
  const [systems] = useStore<System[]>(SYSTEMS_KEY, []);
  const [log] = useStore<SystemLog>(logKey(today), {});
  const active = systems.filter((s) => !s.archived);

  const rows = useMemo(
    () => active.map((s) => ({ sys: s, stats: systemStats(s) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active.length, JSON.stringify(log), systems],
  );

  if (active.length === 0) {
    return (
      <SectionCard title="Compound effect">
        <p className="text-sm text-muted-foreground">
          No systems yet. Goals set the direction — systems create the compounding. Open the
          Systems tab to build your first one from a template.
        </p>
      </SectionCard>
    );
  }

  const compound = Math.round(
    (rows.reduce((a, r) => a + r.stats.compound, 0) / rows.length) * 100,
  );
  const doneToday = rows.reduce((a, r) => a + r.stats.todayDone, 0);
  const dueToday = rows.reduce((a, r) => a + r.stats.todayTotal, 0);
  const bestChain = Math.max(...rows.map((r) => r.stats.chain));
  const weakest = [...rows].sort((a, b) => a.stats.compound - b.stats.compound)[0];
  const strongest = [...rows].sort((a, b) => b.stats.compound - a.stats.compound)[0];

  return (
    <SectionCard
      title="Compound effect"
      right={<span className="text-xs text-muted-foreground">{active.length} systems</span>}
    >
      <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-3">
        <div className="relative h-16 w-16 shrink-0">
          <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
            <circle cx="32" cy="32" r="27" fill="none" stroke="var(--color-ring-track)" strokeWidth="7" />
            <circle
              cx="32"
              cy="32"
              r="27"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 27}
              strokeDashoffset={2 * Math.PI * 27 * (1 - compound / 100)}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-bold tabular-nums">
            {compound}%
          </span>
        </div>
        <div className="min-w-0 flex-1 space-y-1 text-sm">
          <p className="text-muted-foreground">
            Actions today{" "}
            <span className="font-display font-bold text-foreground tabular-nums">
              {doneToday}/{dueToday}
            </span>{" "}
            · best chain{" "}
            <span className="font-display font-bold text-foreground tabular-nums">{bestChain}d</span>
          </p>
          {strongest && (
            <p className="truncate text-xs text-success">
              Strongest: {strongest.sys.name} · {Math.round(strongest.stats.compound * 100)}%
            </p>
          )}
          {weakest && (
            <p className="truncate text-xs text-destructive">
              Weakest link: {weakest.sys.name}
              {weakest.stats.bottleneck ? ` — ${weakest.stats.bottleneck.action.text}` : ""}
            </p>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-2">
      <div className="font-display text-base font-bold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

/* ---------------------------------- Habits --------------------------------- */

function HabitsSection() {
  const today = todayKey();
  const [habits, setHabits] = useStore<Habit[]>("habits:list", []);
  const [log, setLog] = useStore<HabitLog>(`habits:${today}`, {});
  const [filter, setFilter] = useState<Category | "All">("All");
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<Category>("Personal");

  const visible = habits.filter((h) => filter === "All" || h.category === filter);
  const done = visible.filter((h) => log[h.id]).length;

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {done}/{visible.length} completed today
        </p>
        <ResetButton onClick={() => setLog({})} />
      </div>

      <SectionCard title="Add habit">
        <div className="flex flex-wrap gap-2">
          <input
            placeholder="e.g. Read 10 pages"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newName.trim()) {
                setHabits((h) => [...h, { id: uid(), name: newName.trim(), category: newCat }]);
                setNewName("");
              }
            }}
            className="min-w-[160px] flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value as Category)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={() => {
              if (newName.trim()) {
                setHabits((h) => [...h, { id: uid(), name: newName.trim(), category: newCat }]);
                setNewName("");
              }
            }}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </SectionCard>

      <div className="flex flex-wrap gap-2">
        {(["All", ...CATEGORIES] as const).map((c) => (
          <PillToggle key={c} active={filter === c} onClick={() => setFilter(c)} label={c} />
        ))}
      </div>

      <HabitTracker habits={habits} />


      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No habits yet. Add your first above.
        </p>
      ) : (
        <ul className="space-y-2">
          {visible.map((h) => (
            <HabitRow
              key={h.id}
              habit={h}
              done={!!log[h.id]}
              onToggle={() => setLog((l) => ({ ...l, [h.id]: !l[h.id] }))}
              onEdit={(name, cat) =>
                setHabits((list) =>
                  list.map((x) => (x.id === h.id ? { ...x, name, category: cat } : x)),
                )
              }
              onDelete={() => {
                if (confirm(`Delete "${h.name}"?`)) {
                  setHabits((list) => list.filter((x) => x.id !== h.id));
                }
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function HabitRow({
  habit,
  done,
  onToggle,
  onEdit,
  onDelete,
}: {
  habit: Habit;
  done: boolean;
  onToggle: () => void;
  onEdit: (name: string, cat: Category) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(habit.name);
  const [cat, setCat] = useState<Category>(habit.category);

  if (editing) {
    return (
      <li className="flex items-center gap-2 rounded-xl border border-border bg-background p-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
        />
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value as Category)}
          className="rounded-md border border-input bg-background px-1 py-1 text-xs"
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={() => {
            if (name.trim()) onEdit(name.trim(), cat);
            setEditing(false);
          }}
          className="rounded-md bg-primary p-1.5 text-primary-foreground"
        >
          <Check className="h-4 w-4" />
        </button>
        <button onClick={() => setEditing(false)} className="rounded-md border border-border p-1.5">
          <X className="h-4 w-4" />
        </button>
      </li>
    );
  }

  return (
    <li
      className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
        done ? "border-primary bg-primary/10" : "border-border bg-background"
      }`}
    >
      <button
        onClick={onToggle}
        className={`h-6 w-6 shrink-0 rounded-full border-2 ${
          done ? "border-primary bg-primary" : "border-muted-foreground/40"
        }`}
      >
        {done && (
          <svg viewBox="0 0 24 24" className="h-full w-full text-primary-foreground">
            <path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19l12-12-1.4-1.4z" />
          </svg>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{habit.name}</div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {habit.category}
        </div>
      </div>
      <button onClick={() => setEditing(true)} className="rounded-md border border-border p-1.5">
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

/* ---------------------------- Skills & abilities --------------------------- */

function SkillsSection() {
  const today = todayKey();
  const [skills, setSkills] = useStore<Skill[]>("skills:list", []);
  const [practice, setPractice] = useStore<Record<string, boolean>>(
    `skills:practice:${today}`,
    {},
  );
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<SkillCategory | "All">("All");
  const [custom, setCustom] = useState("");
  const [customCat, setCustomCat] = useState<SkillCategory>("Character");

  const owned = new Set(skills.map((s) => s.name.toLowerCase()));
  const suggestions = SKILL_LIBRARY.filter(
    (s) =>
      !owned.has(s.name.toLowerCase()) &&
      (cat === "All" || s.category === cat) &&
      s.name.toLowerCase().includes(q.trim().toLowerCase()),
  );

  const add = (name: string, category: SkillCategory) => {
    if (!name.trim()) return;
    setSkills((l) => [...l, { id: uid(), name: name.trim(), category, level: 0 }]);
  };

  const practicedToday = skills.filter((s) => practice[s.id]).length;
  const avg = skills.length
    ? Math.round(skills.reduce((s, k) => s + k.level, 0) / skills.length)
    : 0;

  return (
    <>
      <section className="grid grid-cols-3 gap-2">
        <MiniStat label="Tracked" value={String(skills.length)} />
        <MiniStat label="Avg level" value={`${avg}%`} />
        <MiniStat label="Practiced" value={`${practicedToday}/${skills.length}`} />
      </section>

      <SectionCard title="Add a skill or ability">
        <div className="flex flex-wrap gap-2">
          <input
            placeholder="Your own skill…"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                add(custom, customCat);
                setCustom("");
              }
            }}
            className="min-w-[150px] flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <select
            value={customCat}
            onChange={(e) => setCustomCat(e.target.value as SkillCategory)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          >
            {SKILL_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={() => {
              add(custom, customCat);
              setCustom("");
            }}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search the skill library…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full rounded-md border border-input bg-background pl-8 pr-3 py-2 text-sm"
          />
        </div>

        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <div className="flex w-max gap-1.5" role="tablist" aria-label="Skill categories">
            {(["All", ...SKILL_CATEGORIES] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                role="tab"
                aria-selected={cat === c}
                className={`h-8 shrink-0 rounded-full border px-3 text-[11px] font-medium ${
                  cat === c
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <ul className="max-h-48 space-y-1.5 overflow-y-auto overscroll-contain pr-1 [scrollbar-gutter:stable]">
          {suggestions.slice(0, 24).map((s) => (
            <li key={s.name}>
              <button
                onClick={() => add(s.name, s.category)}
                className="flex w-full items-center gap-2 rounded-lg border border-dashed border-border bg-background px-2.5 py-2 text-left text-xs hover:border-primary hover:bg-primary/5"
              >
                <Plus className="h-3 w-3 text-primary" />
                <span className="min-w-0 flex-1">{s.name}</span>
                <span className="shrink-0 text-[9px] text-muted-foreground">{s.category}</span>
              </button>
            </li>
          ))}
          {suggestions.length === 0 && (
            <li className="text-xs text-muted-foreground">No suggestions left here.</li>
          )}
        </ul>
      </SectionCard>

      {skills.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Pick skills to build from the library above — character, resilience, endurance,
          productivity, professional and entrepreneurial abilities.
        </p>
      ) : (
        <SectionCard
          title={`My skills · ${skills.length}`}
          onReset={() => setPractice({})}
        >
          <ul className="max-h-[32rem] space-y-2.5 overflow-y-auto overscroll-contain pr-1 [scrollbar-gutter:stable]">
            {skills.map((s) => (
              <li key={s.id} className="rounded-xl border border-border bg-background p-3">
                <div className="flex items-start gap-2">
                  <button
                    onClick={() => setPractice((p) => ({ ...p, [s.id]: !p[s.id] }))}
                    aria-label="Practiced today"
                    className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 ${
                      practice[s.id] ? "border-primary bg-primary" : "border-muted-foreground/40"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{s.name}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {s.category} · {levelName(s.level)}
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-sm font-bold tabular-nums">
                    {s.level}%
                  </span>
                  <button
                    onClick={() => setSkills((l) => l.filter((x) => x.id !== s.id))}
                    className="shrink-0 text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${s.level}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={s.level}
                  onChange={(e) =>
                    setSkills((l) =>
                      l.map((x) => (x.id === s.id ? { ...x, level: Number(e.target.value) } : x)),
                    )
                  }
                  className="mt-2 w-full accent-[var(--color-primary)]"
                />
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <Sparkle className="h-3.5 w-3.5 text-primary" />
        Small daily reps compound — tick a skill each day you train it.
      </p>
    </>
  );
}

function levelName(level: number) {
  if (level >= 90) return "Mastery";
  if (level >= 70) return "Advanced";
  if (level >= 45) return "Competent";
  if (level >= 20) return "Developing";
  return "Beginner";
}

/* ---------------------------- Priorities & to-dos -------------------------- */

function Top5Section() {
  const today = todayKey();
  const [prios, setPrios] = useStore<Priority[]>(`prio:${today}`, []);
  const [text, setText] = useState("");
  const canAdd = prios.length < 5;

  return (
    <SectionCard
      title={`Top 5 priorities · ${prios.filter((p) => p.done).length}/${prios.length}`}
      onReset={() => setPrios([])}
    >
      <p className="text-xs text-muted-foreground">
        The 5 things that would make today a win. Move the needle, not the noise.
      </p>
      {canAdd && (
        <div className="flex gap-2">
          <input
            placeholder="Priority…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && text.trim()) {
                setPrios((l) => [...l, { id: uid(), text: text.trim() }]);
                setText("");
              }
            }}
            className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={() => {
              if (text.trim()) {
                setPrios((l) => [...l, { id: uid(), text: text.trim() }]);
                setText("");
              }
            }}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Add
          </button>
        </div>
      )}
      <ul className="space-y-2">
        {prios.map((p, i) => (
          <li
            key={p.id}
            className={`flex items-center gap-3 rounded-xl border p-3 ${
              p.done ? "border-primary bg-primary/10" : "border-border bg-background"
            }`}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
              {i + 1}
            </div>
            <button
              onClick={() =>
                setPrios((l) => l.map((x) => (x.id === p.id ? { ...x, done: !x.done } : x)))
              }
              className={`min-w-0 flex-1 text-left text-sm ${
                p.done ? "line-through text-muted-foreground" : "font-medium"
              }`}
            >
              {p.text}
            </button>
            <button
              onClick={() => setPrios((l) => l.filter((x) => x.id !== p.id))}
              className="shrink-0 text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function TodoSection() {
  const today = todayKey();
  const [todos, setTodos] = useStore<Todo[]>(`todo:${today}`, []);
  const [text, setText] = useState("");
  const doneCount = todos.filter((t) => t.done).length;

  return (
    <SectionCard title={`To-do · ${doneCount}/${todos.length}`} onReset={() => setTodos([])}>
      <div className="flex gap-2">
        <input
          placeholder="What needs to happen today?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && text.trim()) {
              setTodos((l) => [...l, { id: uid(), text: text.trim() }]);
              setText("");
            }
          }}
          className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <button
          onClick={() => {
            if (text.trim()) {
              setTodos((l) => [...l, { id: uid(), text: text.trim() }]);
              setText("");
            }
          }}
          className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {todos.length === 0 ? (
        <p className="text-sm text-muted-foreground">Empty list. Enjoy the calm.</p>
      ) : (
        <ul className="space-y-2">
          {todos.map((t) => (
            <li
              key={t.id}
              className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${
                t.done ? "border-primary bg-primary/10" : "border-border bg-background"
              }`}
            >
              <button
                onClick={() =>
                  setTodos((l) => l.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))
                }
                className={`h-5 w-5 shrink-0 rounded-full border-2 ${
                  t.done ? "border-primary bg-primary" : "border-muted-foreground/40"
                }`}
              />
              <span
                className={`min-w-0 flex-1 ${t.done ? "line-through text-muted-foreground" : ""}`}
              >
                {t.text}
              </span>
              <button
                onClick={() => setTodos((l) => l.filter((x) => x.id !== t.id))}
                className="shrink-0 text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

/* --------------------------------- Journal -------------------------------- */

const PROMPTS = [
  "What did I do today that my future self will thank me for?",
  "Where did I fall short, and what is the one fix for tomorrow?",
  "What am I grateful for right now?",
  "What did I learn today worth keeping?",
  "Who did I serve or help today?",
];

function JournalSection() {
  const today = todayKey();
  const [entries, setEntries] = useStore<JournalEntry[]>("journal:list", []);
  const existing = entries.find((e) => e.date === today);
  const [text, setText] = useState(existing?.text || "");
  const [showAll, setShowAll] = useState(false);

  const save = () => {
    setEntries((list) => {
      const other = list.filter((e) => e.date !== today);
      if (!text.trim()) return other;
      return [{ date: today, text }, ...other].sort((a, b) => b.date.localeCompare(a.date));
    });
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <>
      <SectionCard title={`Journal · ${today}`}>
        <div className="flex flex-wrap gap-1.5">
          {PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => setText((t) => (t ? `${t}\n\n${p}\n` : `${p}\n`))}
              className="rounded-full border border-dashed border-border px-2.5 py-1 text-[11px] text-muted-foreground hover:border-primary hover:text-foreground"
            >
              {p.length > 34 ? `${p.slice(0, 32)}…` : p}
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={save}
          rows={10}
          placeholder="Reflect on today. Wins, struggles, lessons, du'a, gratitude…"
          className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed"
        />
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={save}
            className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
          >
            Save entry
          </button>
          <span className="text-[11px] tabular-nums text-muted-foreground">{words} words</span>
          <button
            onClick={() => setShowAll((s) => !s)}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            {showAll ? "Hide history" : `History (${entries.length})`}
          </button>
        </div>
      </SectionCard>

      {showAll && (
        <SectionCard title="Past entries">
          {entries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No entries yet.</p>
          ) : (
            <ul className="space-y-3">
              {entries.map((e) => (
                <li key={e.date} className="rounded-xl border border-border bg-background p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {e.date}
                    </div>
                    <button
                      onClick={() =>
                        confirm("Delete this entry?") &&
                        setEntries((l) => l.filter((x) => x.date !== e.date))
                      }
                      className="text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm">{e.text}</p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      )}
    </>
  );
}
