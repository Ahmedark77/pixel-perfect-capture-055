import { useMemo, useState } from "react";
import { useStore, todayKey, uid } from "@/lib/store";
import { SectionCard } from "@/components/SectionCard";
import { NumberInput } from "@/components/NumberInput";
import {
  SYSTEM_CATEGORIES,
  SYSTEM_TEMPLATES,
  SYSTEMS_KEY,
  logKey,
  systemStats,
  type Cadence,
  type System,
  type SystemAction,
  type SystemCategory,
  type SystemLog,
  type SystemTemplate,
} from "@/lib/systems";
import {
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Flame,
  Layers,
  Archive,
  ArchiveRestore,
  TriangleAlert,
  Zap,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ================================ helpers ================================= */

function fromTemplate(t: SystemTemplate): System {
  return {
    id: uid(),
    name: t.name,
    identity: t.identity,
    category: t.category,
    cue: t.cue,
    reward: t.reward,
    createdAt: todayKey(),
    actions: t.actions.map((a) => ({ id: uid(), ...a })),
  };
}

function pct(n: number) {
  return Math.round(Math.max(0, Math.min(1, n)) * 100);
}

/* =============================== main tab ================================= */

export function SystemsSection() {
  const today = todayKey();
  const [systems, setSystems] = useStore<System[]>(SYSTEMS_KEY, []);
  const [log, setLog] = useStore<SystemLog>(logKey(today), {});
  const [showArchived, setShowArchived] = useState(false);
  const [building, setBuilding] = useState(false);

  const active = systems.filter((s) => !s.archived);
  const archived = systems.filter((s) => s.archived);

  const stats = useMemo(
    () => active.map((s) => ({ sys: s, st: systemStats(s) })),
    // recompute whenever the log or the definitions change
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active.map((s) => s.id + s.actions.length).join("|"), JSON.stringify(log)],
  );

  const compound = stats.length
    ? stats.reduce((a, b) => a + b.st.compound, 0) / stats.length
    : 0;
  const dueToday = stats.reduce((a, b) => a + b.st.todayTotal, 0);
  const doneToday = stats.reduce((a, b) => a + b.st.todayDone, 0);
  const bestChain = stats.reduce((a, b) => Math.max(a, b.st.chain), 0);

  const strongest = [...stats].sort((a, b) => b.st.compound - a.st.compound)[0];
  const weakest = [...stats].sort((a, b) => a.st.compound - b.st.compound)[0];

  const toggle = (id: string) => setLog((l) => ({ ...l, [id]: !l[id] }));

  return (
    <>
      {/* Compound cockpit */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center gap-4 p-4">
          <CompoundDial value={compound} />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Compound effect
            </p>
            <p className="mt-0.5 font-display text-lg font-bold leading-tight">
              {compound >= 0.8
                ? "Compounding hard"
                : compound >= 0.5
                  ? "Building momentum"
                  : compound > 0
                    ? "Chain is fragile"
                    : "No system running yet"}
            </p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Systems beat goals. Repeat the small set of actions until they run themselves.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
          <Kpi label="Today" value={`${doneToday}/${dueToday}`} icon={Target} />
          <Kpi label="Best chain" value={`${bestChain}d`} icon={Flame} />
          <Kpi label="Systems" value={String(active.length)} icon={Layers} />
        </div>
      </section>

      {stats.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {strongest && (
            <InsightCard
              tone="good"
              icon={Zap}
              title="Strongest system"
              body={`${strongest.sys.name} · ${pct(strongest.st.compound)}% compound`}
            />
          )}
          {weakest && (
            <InsightCard
              tone="bad"
              icon={TriangleAlert}
              title="Weakest link"
              body={
                weakest.st.bottleneck
                  ? `${weakest.st.bottleneck.action.text} · ${pct(weakest.st.bottleneck.rate)}%`
                  : `${weakest.sys.name} needs reps`
              }
            />
          )}
        </div>
      )}

      {/* Builder */}
      {building ? (
        <SystemForm
          onCancel={() => setBuilding(false)}
          onSave={(s) => {
            setSystems((l) => [...l, s]);
            setBuilding(false);
          }}
        />
      ) : (
        <button
          onClick={() => setBuilding(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/60 py-3.5 text-sm font-semibold text-primary hover:border-primary hover:bg-primary/5"
        >
          <Plus className="h-4 w-4" /> Build a system
        </button>
      )}

      {/* Templates */}
      {active.length < 8 && (
        <SectionCard title="Start from a template">
          <p className="text-xs text-muted-foreground">
            A system = identity + cue + a small set of repeatable actions + reward.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {SYSTEM_TEMPLATES.filter(
              (t) => !systems.some((s) => s.name.toLowerCase() === t.name.toLowerCase()),
            ).map((t) => (
              <li key={t.name}>
                <button
                  onClick={() => setSystems((l) => [...l, fromTemplate(t)])}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-border bg-background px-2.5 py-2 text-left text-xs hover:border-primary hover:bg-primary/5"
                >
                  <Plus className="h-3 w-3 shrink-0 text-primary" />
                  <span className="font-medium">{t.name}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t.category}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {/* Active systems */}
      {active.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No systems yet. Pick a template or build your own — then run it daily.
        </p>
      ) : (
        <ul className="space-y-3">
          {stats.map(({ sys, st }) => (
            <SystemCard
              key={sys.id}
              sys={sys}
              st={st}
              log={log}
              onToggle={toggle}
              onUpdate={(next) =>
                setSystems((l) => l.map((x) => (x.id === sys.id ? next : x)))
              }
              onDelete={() => {
                if (confirm(`Delete system "${sys.name}"?`))
                  setSystems((l) => l.filter((x) => x.id !== sys.id));
              }}
            />
          ))}
        </ul>
      )}

      {archived.length > 0 && (
        <SectionCard
          title={`Archived · ${archived.length}`}
          right={
            <button
              onClick={() => setShowArchived((s) => !s)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              {showArchived ? "Hide" : "Show"}
            </button>
          }
        >
          {showArchived && (
            <ul className="space-y-2">
              {archived.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center gap-2 rounded-xl border border-border bg-background p-3 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate">{s.name}</span>
                  <button
                    onClick={() =>
                      setSystems((l) =>
                        l.map((x) => (x.id === s.id ? { ...x, archived: false } : x)),
                      )
                    }
                    className="rounded-md border border-border p-1.5"
                    aria-label="Restore"
                  >
                    <ArchiveRestore className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setSystems((l) => l.filter((x) => x.id !== s.id))}
                    className="rounded-md border border-border p-1.5 text-destructive"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      )}
    </>
  );
}

/* ============================== small pieces ============================== */

function Kpi({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Flame;
}) {
  return (
    <div className="px-3 py-2.5 text-center">
      <Icon className="mx-auto h-3.5 w-3.5 text-primary" />
      <div className="mt-1 font-display text-base font-bold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

function CompoundDial({ value }: { value: number }) {
  const p = pct(value);
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
        <circle cx="36" cy="36" r={r} fill="none" strokeWidth="7" stroke="var(--ring-track)" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          stroke="var(--color-primary)"
          strokeDasharray={c}
          strokeDashoffset={c - (c * p) / 100}
          className="transition-all duration-700"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-bold tabular-nums">
        {p}%
      </span>
    </div>
  );
}

function InsightCard({
  tone,
  icon: Icon,
  title,
  body,
}: {
  tone: "good" | "bad";
  icon: typeof Zap;
  title: string;
  body: string;
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-card p-3">
      <span
        className={cn(
          "mt-0.5 rounded-lg p-1.5",
          tone === "good" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          {title}
        </div>
        <div className="text-sm font-medium leading-snug">{body}</div>
      </div>
    </div>
  );
}

/* ============================== system card =============================== */

function SystemCard({
  sys,
  st,
  log,
  onToggle,
  onUpdate,
  onDelete,
}: {
  sys: System;
  st: ReturnType<typeof systemStats>;
  log: SystemLog;
  onToggle: (id: string) => void;
  onUpdate: (next: System) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li>
        <SystemForm
          initial={sys}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            onUpdate(next);
            setEditing(false);
          }}
        />
      </li>
    );
  }

  const ratio = st.todayTotal ? st.todayDone / st.todayTotal : 0;

  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-start gap-3 p-4 pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
              {sys.category}
            </span>
            {st.chain > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums text-primary">
                <Flame className="h-3 w-3" /> {st.chain}d
              </span>
            )}
          </div>
          <h3 className="mt-1 truncate font-display text-lg font-bold">{sys.name}</h3>
          {sys.identity && (
            <p className="mt-0.5 text-xs italic leading-snug text-muted-foreground">
              “{sys.identity}”
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => setEditing(true)}
            className="rounded-md border border-border p-1.5"
            aria-label="Edit system"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onUpdate({ ...sys, archived: true })}
            className="rounded-md border border-border p-1.5"
            aria-label="Archive system"
          >
            <Archive className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="rounded-md border border-border p-1.5 text-destructive"
            aria-label="Delete system"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* today progress */}
      <div className="px-4">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-muted-foreground">Today</span>
          <span className="tabular-nums font-semibold">
            {st.todayDone}/{st.todayTotal}
          </span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${pct(ratio)}%` }}
          />
        </div>
      </div>

      {/* actions */}
      <ul className="mt-3 space-y-1.5 px-4">
        {sys.actions.map((a) => {
          const done = !!log[a.id];
          return (
            <li key={a.id}>
              <button
                onClick={() => onToggle(a.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors",
                  done ? "border-primary bg-primary/10" : "border-border bg-background",
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2",
                    done ? "border-primary bg-primary" : "border-muted-foreground/40",
                  )}
                >
                  {done && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
                </span>
                <span className="min-w-0 flex-1 text-sm leading-snug">
                  {a.text}
                  {a.minimum && (
                    <span className="ml-1.5 rounded bg-primary/10 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                      min
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {a.cadence === "daily" ? "daily" : `${a.perWeek || 1}×/wk`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* cue / reward */}
      {(sys.cue || sys.reward) && (
        <div className="mt-3 grid gap-2 px-4 sm:grid-cols-2">
          {sys.cue && <MetaLine label="Cue" value={sys.cue} />}
          {sys.reward && <MetaLine label="Reward" value={sys.reward} />}
        </div>
      )}

      {/* footer stats */}
      <div className="mt-3 grid grid-cols-3 divide-x divide-border border-t border-border">
        <MiniFoot label="Compound" value={`${pct(st.compound)}%`} />
        <MiniFoot label="Consistency 30d" value={`${pct(st.consistency)}%`} />
        <MiniFoot label="Best chain" value={`${st.bestChain}d`} />
      </div>

      <div className="flex items-end gap-[3px] border-t border-border px-4 py-3">
        {st.series.map((v, i) => (
          <div
            key={i}
            className={cn(
              "h-8 flex-1 rounded-sm",
              v >= 0.999 ? "bg-primary" : v > 0 ? "bg-primary/40" : "bg-[var(--ring-track)]",
            )}
            style={{ height: `${Math.max(6, v * 32)}px` }}
            title={`${pct(v)}%`}
          />
        ))}
      </div>
    </li>
  );
}

function MetaLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background px-2.5 py-2">
      <div className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="text-xs leading-snug">{value}</div>
    </div>
  );
}

function MiniFoot({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-2.5 text-center">
      <div className="font-display text-sm font-bold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

/* ================================= form ================================== */

function SystemForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: System;
  onSave: (s: System) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name || "");
  const [identity, setIdentity] = useState(initial?.identity || "");
  const [category, setCategory] = useState<SystemCategory>(initial?.category || "Deep Work");
  const [cue, setCue] = useState(initial?.cue || "");
  const [reward, setReward] = useState(initial?.reward || "");
  const [actions, setActions] = useState<SystemAction[]>(initial?.actions || []);
  const [draft, setDraft] = useState("");
  const [cadence, setCadence] = useState<Cadence>("daily");
  const [perWeek, setPerWeek] = useState(3);

  const addAction = () => {
    if (!draft.trim()) return;
    setActions((l) => [
      ...l,
      {
        id: uid(),
        text: draft.trim(),
        cadence,
        ...(cadence === "weekly" ? { perWeek: Math.max(1, perWeek) } : {}),
      },
    ]);
    setDraft("");
  };

  const save = () => {
    if (!name.trim() || actions.length === 0) return;
    onSave({
      id: initial?.id || uid(),
      createdAt: initial?.createdAt || todayKey(),
      archived: initial?.archived,
      name: name.trim(),
      identity: identity.trim(),
      category,
      cue: cue.trim(),
      reward: reward.trim(),
      actions,
    });
  };

  return (
    <section className="space-y-3 rounded-2xl border border-primary/40 bg-card p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">
          {initial ? "Edit system" : "New system"}
        </h2>
        <button onClick={onCancel} className="rounded-md border border-border p-1.5">
          <X className="h-4 w-4" />
        </button>
      </div>

      <Field label="System name">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Deep Work Engine"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </Field>

      <Field label="Identity / goal">
        <input
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          placeholder="I am someone who…"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </Field>

      <Field label="Category">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as SystemCategory)}
          className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm"
        >
          {SYSTEM_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Cue / trigger">
          <input
            value={cue}
            onChange={(e) => setCue(e.target.value)}
            placeholder="After fajr…"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Reward">
          <input
            value={reward}
            onChange={(e) => setReward(e.target.value)}
            placeholder="Coffee + tick the chain"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </Field>
      </div>

      <Field label="Action set">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addAction()}
              placeholder="One repeatable action…"
              className="min-w-[150px] flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value as Cadence)}
              className="rounded-md border border-input bg-background px-2 py-2 text-sm"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
            {cadence === "weekly" && (
              <NumberInput
                value={perWeek}
                onChange={setPerWeek}
                min={1}
                max={7}
                ariaLabel="Times per week"
                className="w-16"
              />
            )}
            <button
              onClick={addAction}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>

          {actions.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Add 2–5 actions. Mark one as the minimum viable action — the version you do even on
              your worst day.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {actions.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center gap-2 rounded-xl border border-border bg-background p-2.5 text-sm"
                >
                  <button
                    onClick={() =>
                      setActions((l) =>
                        l.map((x) => ({ ...x, minimum: x.id === a.id ? !x.minimum : false })),
                      )
                    }
                    className={cn(
                      "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
                      a.minimum
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    min
                  </button>
                  <span className="min-w-0 flex-1 truncate">{a.text}</span>
                  <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {a.cadence === "daily" ? "daily" : `${a.perWeek || 1}×/wk`}
                  </span>
                  <button
                    onClick={() => setActions((l) => l.filter((x) => x.id !== a.id))}
                    className="shrink-0 text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Field>

      <div className="flex gap-2">
        <button
          onClick={save}
          disabled={!name.trim() || actions.length === 0}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-40"
        >
          <Check className="h-4 w-4" /> {initial ? "Save changes" : "Create system"}
        </button>
        <button
          onClick={onCancel}
          className="rounded-md border border-border px-4 py-2.5 text-sm"
        >
          Cancel
        </button>
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}
