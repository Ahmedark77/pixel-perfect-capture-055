import { AnimatedValue } from "@/components/MetricCard";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, CheckCheck, Clock, FolderKanban, Moon, Plus, Wallet } from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import { Button } from "@/components/ui/button";

type OverviewProps = {
  greeting: string;
  name: string;
  date: string;
  schedule: string;
  overall: number;
  prayers: number;
  habits: number;
  habitTotal: number;
  focus: number;
  focusGoal: number;
  netWorth: string;
  income: string;
  expenses: string;
  weekAverage: number;
  week: { key: string; label: string; value: number; isToday: boolean }[];
  areas: { label: string; value: number }[];
  priorities: { id: string; text: string; done?: boolean }[];
  quote: { text: string; author: string } | null | undefined;
  history: { label: string; value: number }[];
  projects: { done: number; total: number };
};

/** Desktop-only composition; all values come from the existing dashboard stores. */
export function DesktopOverview(props: OverviewProps) {
  const points = props.week.map((day, index) => `${48 + index * 100},${218 - day.value * 170}`).join(" ");
  return (
    <div className="desktop-overview hidden space-y-6 md:block">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">Your personal command center</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight">{props.greeting}, {props.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{props.date} · {props.schedule} · Make room for what matters.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="rounded-full"><Link to="/schedule"><CalendarDays className="size-4" />Plan my day</Link></Button>
          <Button asChild className="rounded-full"><Link to="/progress"><Plus className="size-4" />Set priorities</Link></Button>
        </div>
      </header>

      <div className="overview-kpis grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Link to="/muslim" className="workspace-panel kpi-card kpi-primary">
          <div className="flex items-center justify-between text-sm"><span>Prayers today</span><Moon className="size-4" /></div>
          <div className="mt-6 flex items-end justify-between gap-4"><p className="font-display text-4xl font-semibold tabular-nums">{props.prayers}<span className="ml-1 text-base opacity-60">/ 5</span></p><span className="rounded-full border border-current/20 px-2 py-1 text-xs">{props.prayers * 20}%</span></div>
          <p className="mt-3 text-xs opacity-70">A foundation for an intentional day</p>
        </Link>
        <Link to="/progress" className="workspace-panel kpi-card">
          <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Habits completed</span><CheckCheck className="size-4" /></div>
          <p className="mt-6 font-display text-4xl font-semibold tabular-nums">{props.habits}<span className="ml-1 text-base text-muted-foreground">/ {props.habitTotal}</span></p>
          <p className="mt-3 text-xs text-muted-foreground">Small actions. Lasting compound effect.</p>
        </Link>
        <Link to="/knowledge" className="workspace-panel kpi-card kpi-secondary">
          <div className="flex items-center justify-between text-sm"><span>Focus time</span><Clock className="size-4" /></div>
          <p className="mt-6 font-display text-4xl font-semibold tabular-nums">{props.focus}<span className="ml-1 text-base opacity-60">min</span></p>
          <p className="mt-3 text-xs opacity-70">Daily target · {props.focusGoal} minutes</p>
        </Link>
        <Link to="/finance" className="workspace-panel kpi-card">
          <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Net worth</span><Wallet className="size-4" /></div>
          <p className="mt-6 truncate font-display text-4xl font-semibold tabular-nums"><AnimatedValue value={props.netWorth} /></p>
          <p className="mt-3 text-xs text-muted-foreground">Across your saved accounts</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="workspace-panel overview-chart xl:col-span-8">
          <div className="flex items-start justify-between gap-4">
            <div><h2 className="font-display text-xl font-semibold">Your weekly rhythm</h2><p className="mt-1 text-xs text-muted-foreground">Prayer consistency · the last seven days</p></div>
            <span className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">Last 7 days</span>
          </div>
          <div className="mt-6 flex items-baseline gap-3"><p className="font-display text-3xl font-semibold"><AnimatedValue value={`${props.weekAverage}%`} /></p><span className="text-xs text-muted-foreground">weekly average · five prayers per day</span></div>
          <svg viewBox="0 0 700 270" className="mt-5 w-full overflow-visible" role="img" aria-label="Seven-day prayer consistency chart">
            <defs><linearGradient id="rhythm-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" /><stop offset="100%" stopColor="var(--primary)" stopOpacity="0.015" /></linearGradient></defs>
            {[0, 25, 50, 75, 100].map((value) => <g key={value}><line x1="48" x2="648" y1={218 - value * 1.7} y2={218 - value * 1.7} stroke="var(--border)" strokeDasharray="3 6" /><text x="0" y={222 - value * 1.7} fill="var(--muted-foreground)" fontSize="10">{value}%</text></g>)}
            <polygon points={`48,218 ${points} 648,218`} fill="url(#rhythm-fill)" />
            <polyline points={points} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
            {props.week.map((day, index) => <g key={day.key}><circle cx={48 + index * 100} cy={218 - day.value * 170} r={day.isToday ? 5 : 3.5} fill="var(--primary)" stroke="var(--card)" strokeWidth="2"><title>{day.label}: {Math.round(day.value * 100)}%</title></circle><text x={48 + index * 100} y="250" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">{day.label}</text></g>)}
          </svg>
          <div className="grid grid-cols-4 gap-3 border-t border-border pt-5">{props.history.map((item) => <div key={item.label}><p className="text-[11px] text-muted-foreground">{item.label}</p><p className="mt-1 font-display text-lg font-semibold">{Math.round(item.value * 100)}%</p></div>)}</div>
        </section>

        <section className="workspace-panel xl:col-span-4">
          <div className="flex items-center justify-between"><h2 className="font-display text-xl font-semibold">Today, in balance</h2><span className="size-2 rounded-full bg-primary" /></div>
          <p className="mt-1 text-xs text-muted-foreground">Your six daily life areas</p>
          <div className="mx-auto my-5 max-w-[190px]"><ProgressRing value={props.overall} size={190} strokeWidth={10} label="Overall today" sublabel="Keep moving forward" /></div>
          <div className="space-y-3">{props.areas.map((area) => <div key={area.label}><div className="mb-1.5 flex items-center justify-between text-xs"><span className="text-muted-foreground">{area.label}</span><span className="font-medium tabular-nums">{Math.round(area.value * 100)}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-ring-track"><div className="h-full rounded-full bg-primary" style={{ width: `${area.value * 100}%` }} /></div></div>)}</div>
        </section>

        <section className="workspace-panel xl:col-span-5">
          <div className="flex items-center justify-between"><h2 className="font-display text-xl font-semibold">Today's priorities</h2><Link to="/progress" aria-label="Open priorities" className="grid size-8 place-items-center rounded-full border border-border"><ArrowUpRight className="size-4" /></Link></div>
          {props.priorities.length ? <ol className="mt-5 space-y-3">{props.priorities.map((priority, index) => <li key={priority.id} className="flex items-center gap-3 border-b border-border/60 pb-3 text-sm"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs text-muted-foreground">{priority.done ? "✓" : String(index + 1).padStart(2, "0")}</span><span className={priority.done ? "text-muted-foreground line-through" : ""}>{priority.text}</span></li>)}</ol> : <div className="mt-5 rounded-xl border border-dashed border-border px-5 py-8"><p className="text-sm font-medium">Give your day a clear direction.</p><p className="mt-2 text-xs text-muted-foreground">No priorities yet. Choose your five most important wins.</p><Link to="/progress" className="mt-4 inline-flex text-xs font-semibold text-primary">Set today's priorities →</Link></div>}
        </section>
        <section className="workspace-panel xl:col-span-4">
          <div className="flex items-center justify-between"><h2 className="font-display text-xl font-semibold">Financial snapshot</h2><Link to="/finance" aria-label="Open finance"><ArrowUpRight className="size-4 text-muted-foreground" /></Link></div>
          <p className="mt-1 text-xs text-muted-foreground">This month's cash flow</p>
          <div className="mt-6 grid grid-cols-2 gap-4"><div><p className="text-xs text-muted-foreground">Income</p><p className="mt-2 font-display text-2xl font-semibold text-success">{props.income}</p></div><div><p className="text-xs text-muted-foreground">Expenses</p><p className="mt-2 font-display text-2xl font-semibold">{props.expenses}</p></div></div>
          <Link to="/projects" className="mt-6 flex items-center gap-3 rounded-xl border border-border p-4"><FolderKanban className="size-5 text-primary" /><div><p className="text-sm font-medium">Project execution</p><p className="mt-1 text-xs text-muted-foreground">{props.projects.done} of {props.projects.total} steps completed</p></div><ArrowUpRight className="ml-auto size-4" /></Link>
        </section>
        <Link to="/knowledge" className="workspace-panel quote-panel flex flex-col justify-between xl:col-span-3">
          <p className="text-xs font-medium uppercase tracking-[0.16em] opacity-70">A moment of perspective</p>
          <p className="my-6 font-display text-xl font-medium leading-relaxed">{props.quote ? `“${props.quote.text}”` : "Build your personal library of ideas, inspiration, and knowledge."}</p>
          <p className="text-xs opacity-70">{props.quote ? `— ${props.quote.author}` : "Open your knowledge workspace →"}</p>
        </Link>
      </div>
    </div>
  );
}