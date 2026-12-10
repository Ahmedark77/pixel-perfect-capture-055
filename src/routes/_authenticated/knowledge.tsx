import { MetricCard } from "@/components/MetricCard";
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { useEffect, useRef, useState } from "react";
import { useStore, todayKey, uid, removeItem } from "@/lib/store";
import {
  PillToggle,
  ResetButton,
  SectionCard,
} from "@/routes/_authenticated/muslim";
import { Plus, Play, Pause, Square, Trash2, BookOpen, Sparkles, ChevronDown, ChevronUp, Timer, Map, Quote } from "lucide-react";
import { NumberInput } from "@/components/NumberInput";
import { QuotesLibrary } from "@/components/QuotesLibrary";
import { historyStats, historySum, historySeries } from "@/lib/stats";
import { StatTile, GoalBar, StreakStats, Sparkline } from "@/components/Stats";
import { StudyWorkspace } from "@/components/StudyWorkspace";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";

const KNOWLEDGE_TABS: readonly ModuleTab<"Study" | "Roadmap" | "Library" | "Quotes">[] = [
  { id: "Study", label: "Study", icon: Timer },
  { id: "Roadmap", label: "Roadmap", icon: Map },
  { id: "Library", label: "Library", icon: BookOpen },
  { id: "Quotes", label: "Quotes", icon: Quote },
];



export type StudyDay = { minutes: number; focus: string };
export type Book = {
  id: string;
  title: string;
  author?: string;
  category: string;
  pages: number;
  read: number;
};
export type Milestone = { id: string; title: string; done?: boolean; roadmap?: string };

const BOOK_CATEGORIES = [
  "Personal Development",
  "Productivity",
  "Business",
  "Society",
  "History",
  "Psychology",
  "Philosophy",
  "Technology",
  "Biography",
  "Finance",
  "Health",
  "Other",
] as const;

type BookCategory = (typeof BOOK_CATEGORIES)[number];

const BOOK_SUGGESTIONS: { title: string; author: string; category: BookCategory; pages: number }[] = [
  { title: "Atomic Habits", author: "James Clear", category: "Personal Development", pages: 320 },
  { title: "Deep Work", author: "Cal Newport", category: "Productivity", pages: 304 },
  { title: "The 7 Habits of Highly Effective People", author: "Stephen Covey", category: "Personal Development", pages: 432 },
  { title: "Man's Search for Meaning", author: "Viktor Frankl", category: "Psychology", pages: 200 },
  { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", category: "Psychology", pages: 512 },
  { title: "Sapiens", author: "Yuval Noah Harari", category: "History", pages: 464 },
  { title: "The Almanack of Naval Ravikant", author: "Eric Jorgenson", category: "Business", pages: 244 },
  { title: "Zero to One", author: "Peter Thiel", category: "Business", pages: 224 },
  { title: "The Psychology of Money", author: "Morgan Housel", category: "Finance", pages: 256 },
  { title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", category: "Finance", pages: 336 },
  { title: "Meditations", author: "Marcus Aurelius", category: "Philosophy", pages: 254 },
  { title: "Can't Hurt Me", author: "David Goggins", category: "Biography", pages: 364 },
  { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", category: "Technology", pages: 616 },
  { title: "The Pragmatic Programmer", author: "Hunt & Thomas", category: "Technology", pages: 352 },
];

type RoadmapPreset = {
  id: string;
  name: string;
  steps: string[];
};

const ROADMAP_PRESETS: RoadmapPreset[] = [
  {
    id: "ai-ml",
    name: "AI / ML Engineer",
    steps: [
      "Python fluency (numpy, pandas)",
      "Linear algebra & statistics refresh",
      "Classical ML (regression, trees, SVM)",
      "Deep learning fundamentals (PyTorch)",
      "Neural networks (CNN, RNN, Transformer)",
      "LLMs, prompting, fine-tuning, RAG",
      "MLOps: training pipelines, model registry",
      "Deploy: serving, monitoring, evals",
      "Ship 3 portfolio projects",
    ],
  },
  {
    id: "cloud",
    name: "Cloud Solution Architect",
    steps: [
      "Networking, DNS, TLS fundamentals",
      "AWS core services (EC2, S3, IAM, VPC)",
      "Infrastructure as Code (Terraform)",
      "Serverless (Lambda, API Gateway)",
      "Databases: RDS, DynamoDB, Aurora",
      "Security, IAM, KMS, WAF",
      "Well-Architected Framework",
      "Cost optimization & FinOps",
      "AWS Solutions Architect Pro cert",
    ],
  },
  {
    id: "devops",
    name: "DevOps Engineer",
    steps: [
      "Linux, shell scripting, git mastery",
      "Docker & container fundamentals",
      "CI/CD pipelines (GitHub Actions, GitLab)",
      "Kubernetes (deployments, services, helm)",
      "Terraform & Ansible",
      "Observability: Prometheus, Grafana, ELK",
      "Cloud runtime (AWS/GCP/Azure)",
      "SRE practices, SLO/SLI/error budgets",
      "Certified Kubernetes Admin (CKA)",
    ],
  },
  {
    id: "erp",
    name: "ERP Senior Consultant",
    steps: [
      "Business processes (O2C, P2P, R2R)",
      "SAP or Oracle module deep dive",
      "Config vs customization principles",
      "Data migration & cutover",
      "Integration (IDoc, REST, middleware)",
      "Project management (SAP Activate / OUM)",
      "Change management & training",
      "Solution architecture & blueprint",
      "Certification in chosen platform",
    ],
  },
  {
    id: "entrepreneur",
    name: "Entrepreneurship",
    steps: [
      "Identify a real problem (interview 50 people)",
      "MVP: build fast, ship in 30 days",
      "Distribution channels: pick 2, master them",
      "Pricing & unit economics",
      "First 10 paying customers",
      "Retention, referrals, feedback loops",
      "Delegate & hire first team member",
      "Financial model & runway management",
      "Series A readiness or profitable bootstrap",
    ],
  },
];

export const Route = createFileRoute("/_authenticated/knowledge")({
  ssr: false,
  head: () => pageHead("Knowledge", "Organize study sessions, reading, learning roadmaps, and your quotes in The Architect."),
  component: KnowledgePage,
});

function KnowledgePage() {
  const today = todayKey();
  const [tab, setTab] = useState<"Study" | "Roadmap" | "Library" | "Quotes">("Study");
  const [day, setDay] = useStore<StudyDay>(`study:${today}`, { minutes: 0, focus: "" });
  const [books, setBooks] = useStore<Book[]>("books:list", []);
  const [milestones, setMilestones] = useStore<Milestone[]>("roadmap:list", []);

  return (
    <div className="px-5 py-6 space-y-5">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold">Knowledge</h1>
          <p className="text-sm text-muted-foreground">
            Study · roadmaps · library · quotes
          </p>
        </div>
        <ResetButton onClick={() => removeItem(`study:${today}`)} />
      </header>

      <ModuleTabs tabs={KNOWLEDGE_TABS} active={tab} onChange={setTab} ariaLabel="Knowledge sections" />

      <div className="hidden grid-cols-3 gap-4 md:grid">
        <MetricCard label="Focus today" value={`${day.minutes} min`} featured icon={<Timer className="size-5" />} context="Time invested in learning" detail="Minutes saved in today's study record, including logged focus sessions and manual entries." action={() => setTab("Study")} actionLabel="Open focus workspace" />
        <MetricCard label="Learning milestones" value={`${milestones.filter((item) => item.done).length}/${milestones.length}`} icon={<Map className="size-5" />} context="Your personal learning roadmap" detail="Checked milestones across your saved learning roadmaps. Preset suggestions are not counted until imported." action={() => setTab("Roadmap")} actionLabel="Continue your roadmap" />
        <MetricCard label="Personal library" value={`${books.length} books`} icon={<BookOpen className="size-5" />} context="Ideas worth investing in" detail="Books in your saved personal library. Suggested books are not included unless you add them." action={() => setTab("Library")} actionLabel="Explore your books" />
      </div>
      {tab === "Study" && <StudyWorkspace day={day} setDay={setDay} />}
      {tab === "Roadmap" && <RoadmapTab items={milestones} setItems={setMilestones} />}
      {tab === "Library" && <LibraryTab items={books} setItems={setBooks} />}
      {tab === "Quotes" && <QuotesLibrary />}

    </div>
  );
}


function RoadmapTab({
  items,
  setItems,
}: {
  items: Milestone[];
  setItems: (u: Milestone[] | ((p: Milestone[]) => Milestone[])) => void;
}) {
  const [groups, setGroups] = useStore<string[]>("roadmap:groups", []);
  const [newGroup, setNewGroup] = useState("");
  const [pickedPreset, setPickedPreset] = useState<string | null>(null);

  const importPreset = (p: RoadmapPreset) => {
    if (!confirm(`Import "${p.name}" (${p.steps.length} milestones)?`)) return;
    setItems((l) => [
      ...l,
      ...p.steps.map((s) => ({ id: uid(), title: s, roadmap: p.name })),
    ]);
    setGroups((g) => (g.includes(p.name) ? g : [...g, p.name]));
    setPickedPreset(p.id);
  };

  const grouped = items.reduce<Record<string, Milestone[]>>((acc, m) => {
    const key = m.roadmap || "Custom";
    (acc[key] ||= []).push(m);
    return acc;
  }, {});
  for (const g of groups) grouped[g] ||= [];

  const total = items.length;
  const done = items.filter((m) => m.done).length;
  const completedRoadmaps = Object.values(grouped).filter(
    (l) => l.length > 0 && l.every((m) => m.done),
  ).length;

  return (
    <>
      <SectionCard title="Roadmap stats">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile label="Roadmaps" value={String(Object.keys(grouped).length)} tone="primary" />
          <StatTile label="Milestones" value={`${done}/${total}`} />
          <StatTile
            label="Completion"
            value={`${total ? Math.round((done / total) * 100) : 0}%`}
            tone="primary"
          />
          <StatTile
            label="Finished"
            value={String(completedRoadmaps)}
            tone={completedRoadmaps ? "good" : "default"}
            sub="roadmaps"
          />
        </div>
        <GoalBar label="Overall roadmap progress" detail={`${done}/${total}`} pct={total ? done / total : 0} />
      </SectionCard>

      <SectionCard title="Career roadmap presets">
        <p className="text-xs text-muted-foreground">
          Pick a career track — we'll seed the milestones. You can edit, re-order, and check
          them off.
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ROADMAP_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => importPreset(p)}
              className={`text-left rounded-xl border p-3 hover:bg-accent/40 ${
                pickedPreset === p.id
                  ? "border-primary bg-primary/5"
                  : "border-border bg-background"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                <Sparkles className="h-4 w-4 text-primary" /> {p.name}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {p.steps.length} milestones · tap to import
              </p>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Create your own roadmap">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <input
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value)}
            placeholder="Roadmap name (e.g. Arabic fluency)"
            className="min-w-0 rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <button
            onClick={() => {
              const v = newGroup.trim();
              if (!v) return;
              setGroups((g) => (g.includes(v) ? g : [...g, v]));
              setNewGroup("");
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Create
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="Your milestones"
        onReset={() =>
          confirm("Clear all milestones and roadmaps?") && (setItems([]), setGroups([]))
        }
      >
        {Object.keys(grouped).length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No milestones yet — import a preset above or create your own roadmap.
          </p>
        ) : (
          <div className="space-y-3">
            {Object.entries(grouped).map(([group, list]) => (
              <RoadmapGroup
                key={group}
                group={group}
                list={list}
                onAdd={(title) =>
                  setItems((l) => [...l, { id: uid(), title, roadmap: group }])
                }
                onToggle={(id) =>
                  setItems((l) => l.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))
                }
                onRename={(name) => {
                  setItems((l) =>
                    l.map((x) => (x.roadmap === group ? { ...x, roadmap: name } : x)),
                  );
                  setGroups((g) => g.map((x) => (x === group ? name : x)));
                }}
                onDeleteItem={(id) => setItems((l) => l.filter((x) => x.id !== id))}
                onDeleteGroup={() => {
                  if (!confirm(`Delete roadmap "${group}" and its milestones?`)) return;
                  setItems((l) => l.filter((x) => (x.roadmap || "Custom") !== group));
                  setGroups((g) => g.filter((x) => x !== group));
                }}
                onMove={(id, dir) =>
                  setItems((l) => {
                    const next = [...l];
                    const idx = next.findIndex((x) => x.id === id);
                    const sameGroup = next
                      .map((x, i) => ({ x, i }))
                      .filter(({ x }) => (x.roadmap || "Custom") === group);
                    const pos = sameGroup.findIndex((s) => s.x.id === id);
                    const target = sameGroup[pos + dir];
                    if (idx < 0 || !target) return l;
                    [next[idx], next[target.i]] = [next[target.i], next[idx]];
                    return next;
                  })
                }
              />
            ))}
          </div>
        )}
      </SectionCard>
    </>
  );
}

function RoadmapGroup({
  group,
  list,
  onAdd,
  onToggle,
  onRename,
  onDeleteItem,
  onDeleteGroup,
  onMove,
}: {
  group: string;
  list: Milestone[];
  onAdd: (title: string) => void;
  onToggle: (id: string) => void;
  onRename: (name: string) => void;
  onDeleteItem: (id: string) => void;
  onDeleteGroup: () => void;
  onMove: (id: string, dir: 1 | -1) => void;
}) {
  const [step, setStep] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(group);
  const done = list.filter((x) => x.done).length;
  const pct = list.length ? done / list.length : 0;

  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        {renaming ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-w-0 rounded-md border border-input bg-background px-2 py-1 text-sm"
          />
        ) : (
          <h4 className="min-w-0 truncate font-display text-sm font-semibold">{group}</h4>
        )}
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-xs text-muted-foreground tabular-nums">
            {done}/{list.length}
          </span>
          {renaming ? (
            <button
              onClick={() => {
                if (name.trim() && name.trim() !== group) onRename(name.trim());
                setRenaming(false);
              }}
              className="rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground"
            >
              Save
            </button>
          ) : (
            <button
              onClick={() => setRenaming(true)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Rename
            </button>
          )}
          <button onClick={onDeleteGroup} className="text-destructive" aria-label={`Delete ${group}`}>
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
        <div className="h-full bg-primary transition-all" style={{ width: `${Math.round(pct * 100)}%` }} />
      </div>

      <ul className="mt-2 space-y-1.5">
        {list.map((m, i) => (
          <li
            key={m.id}
            className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-md border p-2 text-sm ${
              m.done ? "border-primary bg-primary/10" : "border-border bg-card"
            }`}
          >
            <button
              onClick={() => onToggle(m.id)}
              className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                m.done ? "border-primary bg-primary" : "border-muted-foreground/40"
              }`}
              aria-label={`Toggle ${m.title}`}
            />
            <span className={`min-w-0 ${m.done ? "line-through text-muted-foreground" : ""}`}>
              {m.title}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => onMove(m.id, -1)}
                disabled={i === 0}
                className="text-muted-foreground disabled:opacity-30"
                aria-label="Move up"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onMove(m.id, 1)}
                disabled={i === list.length - 1}
                className="text-muted-foreground disabled:opacity-30"
                aria-label="Move down"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onDeleteItem(m.id)} className="text-destructive" aria-label="Delete">
                <Trash2 className="h-3 w-3" />
              </button>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <input
          value={step}
          onChange={(e) => setStep(e.target.value)}
          placeholder="Add a step…"
          onKeyDown={(e) => {
            if (e.key === "Enter" && step.trim()) {
              onAdd(step.trim());
              setStep("");
            }
          }}
          className="min-w-0 rounded-md border border-input bg-background px-2 py-1.5 text-sm"
        />
        <button
          onClick={() => {
            if (step.trim()) {
              onAdd(step.trim());
              setStep("");
            }
          }}
          className="shrink-0 rounded-md bg-primary px-2.5 py-1.5 text-primary-foreground"
          aria-label="Add step"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}


function LibraryTab({
  items,
  setItems,
}: {
  items: Book[];
  setItems: (u: Book[] | ((p: Book[]) => Book[])) => void;
}) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<BookCategory>("Personal Development");
  const [pages, setPages] = useState(200);
  const [filter, setFilter] = useState<BookCategory | "All">("All");
  const [addOpen, setAddOpen] = useState(false);

  const visible = items.filter((b) => filter === "All" || b.category === filter);
  const suggestions = BOOK_SUGGESTIONS.filter(
    (s) => !items.some((b) => b.title === s.title),
  ).slice(0, 6);

  const reading = items.filter((b) => b.read > 0 && b.read < b.pages).length;
  const finished = items.filter((b) => b.pages > 0 && b.read >= b.pages).length;
  const pagesRead = items.reduce((s, b) => s + (b.read || 0), 0);

  return (
    <>
      <section className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: "In library", value: items.length },
          { label: "Reading", value: reading },
          { label: "Finished", value: finished },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-3">
            <div className="font-display text-xl font-bold tabular-nums">{s.value}</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {s.label}
            </div>
          </div>
        ))}
      </section>
      <p className="text-center text-xs text-muted-foreground">
        {pagesRead} pages read · “Knowledge is power — read, then act.”
      </p>

      <button
        onClick={() => setAddOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold hover:bg-accent/40"
      >
        <span className="inline-flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" /> Add a book
        </span>
        {addOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {addOpen && (
        <SectionCard title="New book">
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_140px_90px_auto]">
            <input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-md border border-input bg-background px-2 py-2 text-sm"
            />
            <input
              placeholder="Author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="rounded-md border border-input bg-background px-2 py-2 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BookCategory)}
              className="rounded-md border border-input bg-background px-2 py-2 text-sm"
            >
              {BOOK_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <NumberInput value={pages} onChange={setPages} placeholder="Pages" ariaLabel="Pages" />
            <button
              onClick={() => {
                if (!title.trim()) return;
                setItems((l) => [
                  ...l,
                  {
                    id: uid(),
                    title: title.trim(),
                    author: author.trim(),
                    category,
                    pages,
                    read: 0,
                  },
                ]);
                setTitle("");
                setAuthor("");
                setPages(200);
                setAddOpen(false);
              }}
              className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
            >
              Add
            </button>
          </div>
        </SectionCard>
      )}


      {suggestions.length > 0 && (
        <SectionCard title="Suggested for your library">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {suggestions.map((s) => (
              <button
                key={s.title}
                onClick={() =>
                  setItems((l) => [
                    ...l,
                    { id: uid(), title: s.title, author: s.author, category: s.category, pages: s.pages, read: 0 },
                  ])
                }
                className="flex items-center gap-2 rounded-xl border border-border bg-background p-2 text-left hover:bg-accent/40"
              >
                <BookOpen className="h-4 w-4 text-primary" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.title}</div>
                  <div className="truncate text-[10px] text-muted-foreground">
                    {s.author} · {s.category}
                  </div>
                </div>
                <Plus className="h-4 w-4 text-primary" />
              </button>
            ))}
          </div>
        </SectionCard>
      )}

      <div className="flex flex-wrap gap-2">
        <PillToggle
          active={filter === "All"}
          onClick={() => setFilter("All")}
          label={`All (${items.length})`}
        />
        {BOOK_CATEGORIES.map((c) => {
          const n = items.filter((b) => b.category === c).length;
          if (n === 0) return null;
          return (
            <PillToggle
              key={c}
              active={filter === c}
              onClick={() => setFilter(c)}
              label={`${c} (${n})`}
            />
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Your library is empty in this category.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visible.map((b) => {
            const pct = Math.round(Math.min(1, b.read / (b.pages || 1)) * 100);
            return (
              <div key={b.id} className="rounded-2xl border border-border bg-card p-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-14 w-10 shrink-0 place-items-center rounded-sm bg-gradient-to-b from-primary/20 to-primary/5 text-primary">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{b.title}</div>
                    {b.author && (
                      <div className="truncate text-xs text-muted-foreground">{b.author}</div>
                    )}
                    <div className="mt-0.5 text-[10px] uppercase tracking-wider text-primary">
                      {b.category}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      confirm(`Remove "${b.title}"?`) &&
                      setItems((l) => l.filter((x) => x.id !== b.id))
                    }
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <input
                    type="number"
                    value={b.read || ""}
                    placeholder="0"
                    onChange={(e) =>
                      setItems((l) =>
                        l.map((x) =>
                          x.id === b.id ? { ...x, read: Number(e.target.value) || 0 } : x,
                        ),
                      )
                    }
                    className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm"
                  />
                  <span className="text-muted-foreground">
                    / {b.pages} pages · {pct}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
