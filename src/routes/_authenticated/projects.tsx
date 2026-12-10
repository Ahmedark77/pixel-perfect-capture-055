import { createFileRoute } from "@tanstack/react-router";
import { ProjectPortfolio } from "@/components/ProjectPortfolio";
import { projectHealth } from "@/lib/workspace-insights";
import { todayKey } from "@/lib/store";
import { pageHead } from "@/lib/page-head";
import { useMemo, useState } from "react";
import { useStore, uid } from "@/lib/store";
import { SectionCard } from "@/components/SectionCard";
import { StatTile, GoalBar } from "@/components/Stats";
import { NumberInput } from "@/components/NumberInput";
import {
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Flag,
  CalendarClock,
  Rocket,
} from "lucide-react";

type Priority = "P1" | "P2" | "P3";
type Status = "Idea" | "Research" | "Building" | "Launching" | "Live" | "Paused";

export type Step = {
  id: string;
  text: string;
  done?: boolean;
  deadline?: string;
  owner?: string;
  phase?: string;
};

export type ProjectNote = { id: string; title: string; body: string; link?: string };

export type Project = {
  id: string;
  name: string;
  type?: string;
  description?: string;
  priority?: Priority;
  status?: Status;
  deadline?: string;
  startDate?: string;
  progressOverride?: number;
  /** Canvas / business plan fields */
  canvas?: {
    vision?: string;
    problem?: string;
    solution?: string;
    customers?: string;
    valueProp?: string;
    revenue?: string;
    costs?: string;
    channels?: string;
    competitors?: string;
    risks?: string;
    metrics?: string;
    budget?: number;
  };
  strategy?: string;
  focusAreas?: string[];
  research?: ProjectNote[];
  insights?: ProjectNote[];
  docs?: ProjectNote[];
  steps: Step[];
};

const PRIORITY_STYLES: Record<Priority, string> = {
  P1: "bg-destructive/15 text-destructive border-destructive/30",
  P2: "bg-primary/15 text-primary border-primary/30",
  P3: "bg-muted text-muted-foreground border-border",
};

const STATUSES: Status[] = ["Idea", "Research", "Building", "Launching", "Live", "Paused"];
const PHASES = ["Discovery", "Design", "Build", "Test", "Launch", "Growth"];
const TYPES = ["Company", "Product", "Solution", "Side project", "Client work", "Personal"];

/** Old saved projects may miss newer fields — normalise before rendering. */
function normalize(p: Partial<Project> | null | undefined): Project {
  return {
    id: p?.id || uid(),
    name: p?.name || "Untitled project",
    type: p?.type || "Product",
    description: p?.description || "",
    priority: (p?.priority as Priority) || "P2",
    status: (p?.status as Status) || "Idea",
    deadline: p?.deadline,
    startDate: p?.startDate,
    canvas: p?.canvas || {},
    strategy: p?.strategy || "",
    focusAreas: Array.isArray(p?.focusAreas) ? p!.focusAreas! : [],
    research: Array.isArray(p?.research) ? p!.research! : [],
    insights: Array.isArray(p?.insights) ? p!.insights! : [],
    docs: Array.isArray(p?.docs) ? p!.docs! : [],
    steps: Array.isArray(p?.steps) ? p!.steps!.filter(Boolean) : [],
  };
}

export const Route = createFileRoute("/_authenticated/projects")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { projectQuery?: string; projectStatus?: string; projectView?: string } => ({
    projectQuery: typeof search["projectQuery"] === "string" ? search["projectQuery"] : undefined,
    projectStatus: typeof search["projectStatus"] === "string" ? search["projectStatus"] : undefined,
    projectView: typeof search["projectView"] === "string" ? search["projectView"] : undefined,
  }),
  head: () => pageHead("Projects", "Plan projects end to end with canvas, research, strategy, and execution steps in The Architect."),
  component: ProjectsPage,
});

function ProjectsPage() {
  const [raw, setProjects] = useStore<Partial<Project>[]>("projects:list", []);
  const projects = useMemo(
    () => (Array.isArray(raw) ? raw.map(normalize) : []),
    [raw],
  );

  const [newName, setNewName] = useState("");
  const [newPrio, setNewPrio] = useState<Priority>("P2");
  const [newType, setNewType] = useState(TYPES[0]);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter = STATUSES.find((status) => status === search.projectStatus) ?? "All";
  const setFilter = (status: "All" | Status) => void navigate({ search: (prev) => ({ ...prev, projectStatus: status }) });
  const query = search.projectQuery ?? "";
  const listView = search.projectView === "List";

  const add = () => {
    if (!newName.trim()) return;
    setProjects((l) => [
      ...(Array.isArray(l) ? l : []),
      normalize({
        id: uid(),
        name: newName.trim(),
        priority: newPrio,
        type: newType,
        status: "Idea",
      }),
    ]);
    setNewName("");
  };

  const update = (id: string, patch: Partial<Project>) =>
    setProjects((l) =>
      (Array.isArray(l) ? l : []).map((p) =>
        p?.id === id ? { ...normalize(p), ...patch } : p,
      ),
    );

  const move = (id: string, dir: -1 | 1) =>
    setProjects((l) => {
      const list = Array.isArray(l) ? l.slice() : [];
      const i = list.findIndex((p) => p?.id === id);
      if (i < 0) return list;
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      [list[i], list[j]] = [list[j], list[i]];
      return list;
    });

  // ---- Portfolio stats ----
  const stats = useMemo(() => {
    const allSteps = projects.flatMap((p) => p.steps);
    const doneSteps = allSteps.filter((s) => s.done).length;
    const today = new Date().toISOString().slice(0, 10);
    const overdue = projects.filter(
      (p) => p.deadline && p.deadline < today && stepPct(p) < 1,
    ).length;
    const active = projects.filter(
      (p) => p.status && !["Live", "Paused"].includes(p.status),
    ).length;
    const overdueSteps = allSteps.filter(
      (s) => !s.done && s.deadline && s.deadline < today,
    ).length;
    const dueSoon = allSteps.filter(
      (s) =>
        !s.done &&
        s.deadline &&
        s.deadline >= today &&
        new Date(s.deadline).getTime() - Date.now() < 7 * 864e5,
    ).length;
    const avg = projects.length
      ? projects.reduce((s, p) => s + stepPct(p), 0) / projects.length
      : 0;
    return {
      total: projects.length,
      active,
      overdue,
      overdueSteps,
      dueSoon,
      steps: allSteps.length,
      doneSteps,
      avg,
      p1: projects.filter((p) => p.priority === "P1").length,
    };
  }, [projects]);

  const visible = projects.filter((project) => (filter === "All" || project.status === filter) && `${project.name} ${project.description ?? ""}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="projects-workspace px-5 py-6 space-y-5">
      <header>
        <h1 className="font-display text-3xl font-bold">Projects</h1>
        <p className="text-sm text-muted-foreground">
          Companies, products & solutions — from idea to launch.
        </p>
      </header>

      <ProjectPortfolio projects={projects} />
      <div className="md:hidden">
      <SectionCard title="Portfolio stats">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile label="Projects" value={String(stats.total)} tone="primary" />
          <StatTile label="Active" value={String(stats.active)} sub={`${stats.p1} × P1`} />
          <StatTile
            label="Steps done"
            value={`${stats.doneSteps}/${stats.steps}`}
            tone={stats.steps && stats.doneSteps === stats.steps ? "good" : "default"}
          />
          <StatTile
            label="Overdue"
            value={String(stats.overdue + stats.overdueSteps)}
            sub={`${stats.dueSoon} due ≤7d`}
            tone={stats.overdue + stats.overdueSteps > 0 ? "bad" : "good"}
          />
        </div>
        <div className="mt-3">
          <GoalBar
            label="Average completion"
            detail={`${Math.round(stats.avg * 100)}%`}
            pct={stats.avg}
          />
        </div>
      </SectionCard>

      </div>
      <SectionCard title="New project">
        <div className="grid gap-2">
          <input
            placeholder="Project / company name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              aria-label="Project type"
              className="min-w-0 rounded-md border border-input bg-background px-2 py-2 text-sm"
            >
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select
              value={newPrio}
              onChange={(e) => setNewPrio(e.target.value as Priority)}
              aria-label="Priority"
              className="min-w-0 rounded-md border border-input bg-background px-2 py-2 text-sm"
            >
              <option value="P1">P1 · Critical</option>
              <option value="P2">P2 · Normal</option>
              <option value="P3">P3 · Someday</option>
            </select>
            <button
              onClick={add}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </div>
      </SectionCard>

      <div className="hidden flex-wrap items-center justify-between gap-3 md:flex"><input aria-label="Search projects" placeholder="Search your projects…" value={query} onChange={(event) => void navigate({ replace: true, search: (prev) => ({ ...prev, projectQuery: event.target.value || undefined }) })} className="min-w-0 flex-1 rounded-xl border border-input bg-card px-4 py-3 text-sm" /><div className="flex gap-1 rounded-xl border border-border p-1">{["Cards", "List"].map((view) => <button key={view} aria-pressed={(listView ? "List" : "Cards") === view} onClick={() => void navigate({ search: (prev) => ({ ...prev, projectView: view }) })} className={`rounded-lg px-3 py-2 text-xs ${((listView ? "List" : "Cards") === view) ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{view}</button>)}</div></div>
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {(["All", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s as "All" | Status)}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${
              filter === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No projects here yet. Add your first above.
        </p>
      ) : (
        <div className={`project-grid space-y-3 ${listView ? "project-list" : ""}`}>
          {visible.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              first={i === 0}
              last={i === visible.length - 1}
              update={(patch) => update(p.id, patch)}
              onUp={() => move(p.id, -1)}
              onDown={() => move(p.id, 1)}
              remove={() => {
                if (confirm(`Delete "${p.name}"?`))
                  setProjects((l) =>
                    (Array.isArray(l) ? l : []).filter((x) => x?.id !== p.id),
                  );
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function stepPct(p: Project): number {
  if (!p.steps.length) return 0;
  return p.steps.filter((s) => s.done).length / p.steps.length;
}

type CardTab = "Execution" | "Canvas" | "Strategy" | "Research" | "Insights" | "Docs";

function ProjectCard({
  project,
  first,
  last,
  update,
  onUp,
  onDown,
  remove,
}: {
  project: Project;
  first: boolean;
  last: boolean;
  update: (patch: Partial<Project>) => void;
  onUp: () => void;
  onDown: () => void;
  remove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<CardTab>("Execution");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const [desc, setDesc] = useState(project.description || "");
  const [deadline, setDeadline] = useState(project.deadline || "");
  const [startDate, setStartDate] = useState(project.startDate || "");
  const [priority, setPriority] = useState<Priority>(project.priority || "P2");
  const [type, setType] = useState(project.type || "Product");
  const [newStep, setNewStep] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [newPhase, setNewPhase] = useState(PHASES[0]);
  const [newFocus, setNewFocus] = useState("");

  const doneCount = project.steps.filter((t) => t.done).length;
  const pct = Math.round(stepPct(project) * 100);
  const prio = project.priority || "P2";
  const today = new Date().toISOString().slice(0, 10);
  const overdue = !!project.deadline && project.deadline < today && pct < 100;
  const dueSoon =
    !!project.deadline &&
    !overdue &&
    new Date(project.deadline).getTime() - Date.now() < 7 * 864e5;

  const addStep = () => {
    if (!newStep.trim()) return;
    update({
      steps: [
        ...project.steps,
        {
          id: uid(),
          text: newStep.trim(),
          deadline: newDeadline || undefined,
          phase: newPhase,
        },
      ],
    });
    setNewStep("");
    setNewDeadline("");
  };

  return (
    <div className="project-card rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start gap-2">
        <div className="flex flex-col">
          <button
            onClick={onUp}
            disabled={first}
            className="rounded-md p-0.5 text-muted-foreground disabled:opacity-30 hover:bg-accent"
            aria-label="Move up"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            onClick={onDown}
            disabled={last}
            className="rounded-md p-0.5 text-muted-foreground disabled:opacity-30 hover:bg-accent"
            aria-label="Move down"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {editing ? (
          <div className="min-w-0 flex-1 space-y-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
            />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={2}
              placeholder="One-line description / mission"
              className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                aria-label="Type"
                className="min-w-0 rounded-md border border-input bg-background px-2 py-1 text-xs"
              >
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                aria-label="Priority"
                className="min-w-0 rounded-md border border-input bg-background px-2 py-1 text-xs"
              >
                <option value="P1">P1 · Critical</option>
                <option value="P2">P2 · Normal</option>
                <option value="P3">P3 · Someday</option>
              </select>
              <label className="flex min-w-0 flex-col gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                Start
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                Deadline
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="min-w-0 font-display text-lg font-semibold">{project.name}</h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${PRIORITY_STYLES[prio]}`}
              >
                <Flag className="h-3 w-3" /> {prio}
              </span>
              <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] text-muted-foreground">
                {project.type}
              </span>
              {project.deadline && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] ${
                    overdue || dueSoon
                      ? "border-destructive/30 bg-destructive/10 text-destructive"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  <CalendarClock className="h-3 w-3" /> {project.deadline}
                  {overdue ? " · late" : ""}
                </span>
              )}
            </div>
            {project.description && (
              <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
            )}
          </div>
        )}

        <div className="flex shrink-0 gap-1">
          {editing ? (
            <>
              <button
                onClick={() => {
                  update({
                    name: name.trim() || project.name,
                    description: desc,
                    priority,
                    type,
                    startDate: startDate || undefined,
                    deadline: deadline || undefined,
                  });
                  setEditing(false);
                }}
                className="rounded-md bg-primary p-1.5 text-primary-foreground"
                aria-label="Save"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setName(project.name);
                  setDesc(project.description || "");
                  setDeadline(project.deadline || "");
                  setStartDate(project.startDate || "");
                  setPriority(project.priority || "P2");
                  setType(project.type || "Product");
                  setEditing(false);
                }}
                className="rounded-md border border-border p-1.5"
                aria-label="Cancel"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                className="rounded-md border border-border p-1.5 hover:bg-accent"
                aria-label="Edit project"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={remove}
                className="rounded-md border border-border p-1.5 text-destructive hover:bg-destructive/10"
                aria-label="Delete project"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      <p className={`mt-4 hidden text-xs font-medium md:block ${projectHealth(project, todayKey()) === "Needs attention" ? "text-destructive" : "text-muted-foreground"}`}>{projectHealth(project, todayKey())} · {project.steps.filter((step) => !step.done).length} steps remaining</p>
      {/* Status + progress */}
      <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <select
          value={project.status || "Idea"}
          onChange={(e) => update({ status: e.target.value as Status })}
          aria-label="Status"
          className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <div className="min-w-0">
          <div className="flex items-baseline justify-between text-[11px] text-muted-foreground">
            <span className="truncate">
              {doneCount}/{project.steps.length} steps
            </span>
            <span className="tabular-nums">{pct}%</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <button
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary"
      >
        <ChevronRight
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-90" : ""}`}
        />
        {open ? "Hide project canvas" : "Open project canvas"}
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {(
              ["Execution", "Canvas", "Strategy", "Research", "Insights", "Docs"] as const
            ).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                  tab === t
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "Execution" && (
            <div className="space-y-3">
              {PHASES.map((ph) => {
                const rows = project.steps.filter(
                  (s) => (s.phase || "Discovery") === ph,
                );
                if (!rows.length) return null;
                const d = rows.filter((r) => r.done).length;
                return (
                  <div key={ph}>
                    <div className="flex items-baseline justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <span>{ph}</span>
                      <span>
                        {d}/{rows.length}
                      </span>
                    </div>
                    <div className="mt-1 space-y-1">
                      {rows.map((s) => (
                        <StepRow
                          key={s.id}
                          step={s}
                          onToggle={() =>
                            update({
                              steps: project.steps.map((x) =>
                                x.id === s.id ? { ...x, done: !x.done } : x,
                              ),
                            })
                          }
                          onEdit={(patch) =>
                            update({
                              steps: project.steps.map((x) =>
                                x.id === s.id ? { ...x, ...patch } : x,
                              ),
                            })
                          }
                          onDelete={() =>
                            update({
                              steps: project.steps.filter((x) => x.id !== s.id),
                            })
                          }
                        />
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="grid gap-2">
                <input
                  placeholder="New step / milestone"
                  value={newStep}
                  onChange={(e) => setNewStep(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addStep()}
                  className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm"
                />
                <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value)}
                    aria-label="Phase"
                    className="min-w-0 rounded-md border border-input bg-background px-2 py-1.5 text-xs"
                  >
                    {PHASES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    aria-label="Step deadline"
                    className="min-w-0 rounded-md border border-input bg-background px-2 py-1.5 text-xs"
                  />
                  <button
                    onClick={addStep}
                    className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground"
                    aria-label="Add step"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "Canvas" && (
            <div className="space-y-2">
              {(
                [
                  ["vision", "Vision / mission"],
                  ["problem", "Problem"],
                  ["solution", "Solution"],
                  ["customers", "Target customers"],
                  ["valueProp", "Value proposition"],
                  ["revenue", "Revenue model"],
                  ["costs", "Cost structure"],
                  ["channels", "Channels & marketing"],
                  ["competitors", "Competition"],
                  ["risks", "Risks & mitigation"],
                  ["metrics", "Key metrics (KPIs)"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </span>
                  <textarea
                    rows={2}
                    value={project.canvas?.[key] || ""}
                    onChange={(e) =>
                      update({ canvas: { ...project.canvas, [key]: e.target.value } })
                    }
                    className="mt-1 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm"
                  />
                </label>
              ))}
              <label className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Budget
                </span>
                <NumberInput
                  value={project.canvas?.budget || 0}
                  onChange={(n) => update({ canvas: { ...project.canvas, budget: n } })}
                  className="w-28 text-right"
                  ariaLabel="Budget"
                />
              </label>
            </div>
          )}

          {tab === "Strategy" && (
            <div className="space-y-3">
              <label className="block">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Strategy & positioning
                </span>
                <textarea
                  rows={5}
                  value={project.strategy || ""}
                  placeholder="How will this win? Positioning, moat, sequencing, partnerships…"
                  onChange={(e) => update({ strategy: e.target.value })}
                  className="mt-1 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm"
                />
              </label>

              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Focus areas
                </span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {(project.focusAreas || []).map((f) => (
                    <span
                      key={f}
                      className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] text-primary"
                    >
                      <Rocket className="h-3 w-3" /> {f}
                      <button
                        onClick={() =>
                          update({
                            focusAreas: (project.focusAreas || []).filter((x) => x !== f),
                          })
                        }
                        aria-label={`Remove ${f}`}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    value={newFocus}
                    onChange={(e) => setNewFocus(e.target.value)}
                    placeholder="Add focus area…"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newFocus.trim()) {
                        update({
                          focusAreas: [...(project.focusAreas || []), newFocus.trim()],
                        });
                        setNewFocus("");
                      }
                    }}
                    className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm"
                  />
                  <button
                    onClick={() => {
                      if (newFocus.trim()) {
                        update({
                          focusAreas: [...(project.focusAreas || []), newFocus.trim()],
                        });
                        setNewFocus("");
                      }
                    }}
                    className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {(tab === "Research" || tab === "Insights" || tab === "Docs") && (
            <NoteList
              kind={tab}
              notes={
                tab === "Research"
                  ? project.research || []
                  : tab === "Insights"
                    ? project.insights || []
                    : project.docs || []
              }
              onChange={(notes) =>
                update(
                  tab === "Research"
                    ? { research: notes }
                    : tab === "Insights"
                      ? { insights: notes }
                      : { docs: notes },
                )
              }
            />
          )}
        </div>
      )}
    </div>
  );
}

function NoteList({
  kind,
  notes,
  onChange,
}: {
  kind: "Research" | "Insights" | "Docs";
  notes: ProjectNote[];
  onChange: (n: ProjectNote[]) => void;
}) {
  const [title, setTitle] = useState("");
  const placeholder =
    kind === "Research"
      ? "Market research, interview, competitor teardown…"
      : kind === "Insights"
        ? "What did you learn? Insight or decision…"
        : "Doc title (spec, architecture, contract…)";

  return (
    <div className="space-y-2">
      {notes.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nothing here yet — capture your first {kind.toLowerCase()} entry.
        </p>
      )}
      {notes.map((n) => (
        <div key={n.id} className="rounded-xl border border-border bg-background p-3">
          <div className="flex items-center gap-2">
            <input
              value={n.title}
              onChange={(e) =>
                onChange(notes.map((x) => (x.id === n.id ? { ...x, title: e.target.value } : x)))
              }
              className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm font-medium"
            />
            <button
              onClick={() => onChange(notes.filter((x) => x.id !== n.id))}
              className="text-destructive"
              aria-label="Delete note"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <textarea
            rows={3}
            value={n.body}
            onChange={(e) =>
              onChange(notes.map((x) => (x.id === n.id ? { ...x, body: e.target.value } : x)))
            }
            placeholder="Details…"
            className="mt-2 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm"
          />
          <input
            value={n.link || ""}
            onChange={(e) =>
              onChange(notes.map((x) => (x.id === n.id ? { ...x, link: e.target.value } : x)))
            }
            placeholder="Link (optional)"
            className="mt-2 w-full rounded-md border border-input bg-background px-2 py-1 text-xs"
          />
        </div>
      ))}
      <div className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === "Enter" && title.trim()) {
              onChange([...notes, { id: uid(), title: title.trim(), body: "" }]);
              setTitle("");
            }
          }}
          className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-2 text-sm"
        />
        <button
          onClick={() => {
            if (title.trim()) {
              onChange([...notes, { id: uid(), title: title.trim(), body: "" }]);
              setTitle("");
            }
          }}
          className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function StepRow({
  step,
  onToggle,
  onEdit,
  onDelete,
}: {
  step: Step;
  onToggle: () => void;
  onEdit: (patch: Partial<Step>) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(step.text);
  const [deadline, setDeadline] = useState(step.deadline || "");
  const [owner, setOwner] = useState(step.owner || "");
  const today = new Date().toISOString().slice(0, 10);
  const late = !step.done && step.deadline && step.deadline < today;

  if (editing) {
    return (
      <div className="space-y-2 rounded-md border border-border bg-background p-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
        />
        <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-1.5">
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            aria-label="Deadline"
            className="min-w-0 rounded-md border border-input bg-background px-2 py-1 text-xs"
          />
          <input
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            placeholder="Owner"
            className="min-w-0 rounded-md border border-input bg-background px-2 py-1 text-xs"
          />
          <button
            onClick={() => {
              if (text.trim())
                onEdit({
                  text: text.trim(),
                  deadline: deadline || undefined,
                  owner: owner || undefined,
                });
              setEditing(false);
            }}
            className="rounded-md bg-primary p-1.5 text-primary-foreground"
            aria-label="Save step"
          >
            <Check className="h-3 w-3" />
          </button>
          <button
            onClick={() => setEditing(false)}
            className="rounded-md border border-border p-1.5"
            aria-label="Cancel"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-background px-2 py-1.5 text-sm">
      <button
        onClick={onToggle}
        aria-label="Toggle step"
        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
          step.done ? "border-primary bg-primary" : "border-muted-foreground/40"
        }`}
      />
      <span
        className={`min-w-0 flex-1 truncate ${step.done ? "line-through text-muted-foreground" : ""}`}
      >
        {step.text}
        {step.owner ? (
          <span className="ml-1 text-[10px] text-muted-foreground">· {step.owner}</span>
        ) : null}
      </span>
      {step.deadline && (
        <span
          className={`shrink-0 text-[10px] ${late ? "font-semibold text-destructive" : "text-muted-foreground"}`}
        >
          {step.deadline}
        </span>
      )}
      <button
        onClick={() => setEditing(true)}
        className="shrink-0 text-muted-foreground hover:text-foreground"
        aria-label="Edit step"
      >
        <Pencil className="h-3 w-3" />
      </button>
      <button onClick={onDelete} className="shrink-0 text-destructive" aria-label="Delete step">
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}
