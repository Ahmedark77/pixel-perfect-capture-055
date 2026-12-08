import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { useStore, todayKey, scheduleTypeToday, appKeys, removeItem } from "@/lib/store";
import { pageHead } from "@/lib/page-head";
import { Button } from "@/components/ui/button";
import type { MuslimDay } from "@/routes/_authenticated/muslim";
import type { NutritionDay, GymDay } from "@/routes/_authenticated/physical";
import type { StudyDay } from "@/routes/_authenticated/knowledge";
import type { Habit, HabitLog, Priority, Todo } from "@/routes/_authenticated/progress";
import { type Quote, DEFAULT_QUOTES } from "@/components/QuotesLibrary";
import { getAccountName, useAccount } from "@/components/AccountProvider";
import type { Account, Expense, Income } from "@/routes/_authenticated/finance";
import type { Project } from "@/routes/_authenticated/projects";
import {
  Moon,
  Clock,
  Wallet,
  TrendingUp,
  TrendingDown,
  Dumbbell,
  FolderKanban,
  Plus,
  CalendarDays,
  Quote as QuoteIcon,
} from "lucide-react";

import { ProgressRing } from "@/components/ProgressRing";
import { DesktopOverview } from "@/components/DesktopOverview";

export const Route = createFileRoute("/_authenticated/dashboard")({
  ssr: false,
  head: () => pageHead("Dashboard", "Your daily Architect overview for prayer, habits, health, projects, and financial progress."),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAccount();
  const today = todayKey();
  const sched = scheduleTypeToday();

  const [muslim] = useStore<MuslimDay>(`muslim:${today}`, {} as MuslimDay);
  const [nut] = useStore<NutritionDay>(`nutrition:${today}`, {} as NutritionDay);
  const [gym] = useStore<GymDay>(`gym:${today}`, {} as GymDay);
  const [study] = useStore<StudyDay>(`study:${today}`, { minutes: 0, focus: "" });
  const [habits] = useStore<Habit[]>("habits:list", []);
  const [habitLog] = useStore<HabitLog>(`habits:${today}`, {});
  const [priorities] = useStore<Priority[]>(`prio:${today}`, []);
  const [todos] = useStore<Todo[]>(`todo:${today}`, []);
  const [quotes] = useStore<Quote[]>("quotes:list", DEFAULT_QUOTES);
  const [accounts] = useStore<Account[]>("fin:accounts", []);
  const [expenses] = useStore<Expense[]>("fin:expenses", []);
  const [incomes] = useStore<Income[]>("fin:incomes", []);
  const [currency] = useStore<string>("fin:currency", "$");
  const [projects] = useStore<Partial<Project>[]>("projects:list", []);


  // Goals come from the same stores the sections edit, so the breakdown stays accurate.
  const [studyGoal] = useStore<number>("study:goalMinutes", 120);
  const [quranGoal] = useStore<number>("muslim:quranGoalPages", 5);
  const [proteinGoal] = useStore<number>("nut:goalProtein", 180);
  const [waterGoal] = useStore<number>("nut:goalWater", 4000);

  // Historical roll-ups (week / month / year averages of prayers-done as a proxy for overall discipline)
  const rollup = useMemo(() => historicalRollup(), [today]);

  const goals = {
    prayers: 5,
    quran: quranGoal || 5,
    study: studyGoal || 120,
    protein: proteinGoal || 180,
    water: waterGoal || 4000,
  };


  const prayersDone = ["fajr", "dhuhr", "asr", "maghrib", "isha"].filter(
    (k) => (muslim as Record<string, unknown>)[k],
  ).length;
  const habitsDone = habits.filter((h) => habitLog[h.id]).length;
  const habitsTotal = habits.length;

  const areaPcts = useMemo(
    () => ({
      Muslim: prayersDone / goals.prayers,
      Quran: Math.min(1, (muslim.quranPages || 0) / goals.quran),
      Study: Math.min(1, (study.minutes || 0) / goals.study),
      Protein: Math.min(1, (nut.protein || 0) / goals.protein),
      Water: Math.min(1, (nut.water || 0) / goals.water),
      Priorities: priorities.length
        ? priorities.filter((p) => p.done).length / priorities.length
        : 0,
    }),
    [muslim, nut, study, priorities, prayersDone, goals],
  );

  const overall =
    Object.values(areaPcts).reduce((a, b) => a + b, 0) /
    Object.values(areaPcts).length;

  // Ring metrics: Muslim achievement, Study, Physical, Projects
  const adhkarPct =
    ((muslim.morningAdhkar ? 1 : 0) + (muslim.eveningAdhkar ? 1 : 0)) / 2;
  const muslimPct = Math.min(
    1,
    (prayersDone / goals.prayers +
      Math.min(1, (muslim.quranPages || 0) / goals.quran) +
      adhkarPct) /
      3,
  );
  const workoutsDone = (gym.workout1 ? 1 : 0) + (gym.workout2 ? 1 : 0);
  const physicalPct = Math.min(
    1,
    (workoutsDone / 2 +
      Math.min(1, (nut.protein || 0) / goals.protein) +
      Math.min(1, (nut.water || 0) / goals.water)) /
      3,
  );
  const projectSteps = useMemo(() => {
    const steps = (Array.isArray(projects) ? projects : []).flatMap(
      (p: Partial<Project>) => (Array.isArray(p?.steps) ? p.steps! : []),
    );
    return { total: steps.length, done: steps.filter((s) => s?.done).length };
  }, [projects]);
  const projectsPct = projectSteps.total
    ? projectSteps.done / projectSteps.total
    : 0;



  // Quote of the day (rotates by date)
  const dayIndex = new Date().getDate() + new Date().getMonth() * 31;
  const quote = quotes.length ? quotes[dayIndex % quotes.length] : null;

  const dateStr = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Finance recap (current month)
  const monthKey = today.slice(0, 7);
  const monthExp = expenses
    .filter((e) => e.date.startsWith(monthKey))
    .reduce((s, e) => s + e.amount, 0);
  const monthInc = incomes
    .filter((e) => e.date.startsWith(monthKey))
    .reduce((s, e) => s + e.amount, 0);
  const netWorth = accounts.reduce((s, a) => s + a.balance, 0);
  const monthNet = monthInc - monthExp;
  const fmt = (n: number) =>
    `${currency}${Math.abs(n).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

  const priosDone = priorities.filter((p) => p.done).length;
  const weekPulse = useMemo(() => prayerWeekPulse(), [today, muslim]);
  const firstName = getAccountName(user).split(/\s+/)[0] ?? "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const weekAverage = Math.round((weekPulse.reduce((sum, day) => sum + day.value, 0) / 7) * 100);

  return (
    <>
    <DesktopOverview greeting={greeting} name={firstName} date={dateStr} schedule={sched} overall={overall} prayers={prayersDone} habits={habitsDone} habitTotal={habitsTotal} focus={study.minutes || 0} focusGoal={goals.study} netWorth={fmt(netWorth)} income={fmt(monthInc)} expenses={fmt(monthExp)} weekAverage={weekAverage} week={weekPulse} areas={Object.entries(areaPcts).map(([label, value]) => ({ label, value }))} priorities={priorities} quote={quote} projects={projectSteps} history={[{ label: "Yesterday", value: rollup.yesterday }, { label: "This week", value: rollup.week }, { label: "This month", value: rollup.month }, { label: "This year", value: rollup.year }]} />
    <div className="space-y-4 px-4 pb-4 pt-4 md:hidden">
      {/* Mobile keeps the original centered identity; desktop gets the reference greeting header. */}
      <header className="text-center lg:flex lg:items-end lg:justify-between lg:gap-8 lg:px-1 lg:text-left">
        <div className="min-w-0">
          <p className="font-arabic text-2xl text-primary lg:text-xl">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground lg:normal-case lg:tracking-normal">
            <span className="lg:hidden">In the name of Allah, the Most Gracious, the Most Merciful</span>
            <span className="hidden lg:inline">In the name of Allah, the Most Gracious, the Most Merciful</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight lg:hidden">THE ARCHITECT</h1>
          <h1 className="mt-4 hidden font-display text-4xl font-semibold tracking-tight lg:block xl:text-[2.75rem]">
            {greeting}, {firstName}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground lg:mt-2 lg:text-sm">
            {dateStr} · {sched}
          </p>
          <p className="mt-2 hidden text-sm text-muted-foreground lg:block">
            {habitsDone}/{habitsTotal || 0} habits complete · {study.minutes || 0} focus minutes · {priosDone}/{priorities.length || 0} priorities finished
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Button asChild variant="outline" className="rounded-xl">
            <Link to="/schedule"><CalendarDays className="size-4" />Plan my day</Link>
          </Button>
          <Button asChild className="rounded-xl">
            <Link to="/progress"><Plus className="size-4" />Set priorities</Link>
          </Button>
        </div>
      </header>

      {/* Desktop uses a 12-column analytic cockpit; the phone bento remains compact. */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-12 lg:gap-5">
        {/* Overall progress — hero card */}
        <BentoCard className="col-span-2 flex flex-col justify-between p-5 md:row-span-2 lg:order-1 lg:col-span-5 lg:row-span-1 lg:min-h-[360px] lg:p-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground lg:text-xs">
                  Today&apos;s command center
                </p>
                <p className="mt-1 hidden text-sm text-muted-foreground lg:block">Six life areas, one intentional day</p>
              </div>
              <span className="hidden rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary lg:inline-flex">
                {Math.round(overall * 100)}% complete
              </span>
            </div>
            <div className="lg:mt-5 lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:items-center lg:gap-5">
              <div className="mx-auto mt-4 w-full max-w-[200px] lg:mx-0 lg:mt-0 lg:max-w-[180px]">
                <ProgressRing
                  value={overall}
                  size={180}
                  strokeWidth={12}
                  label="Overall today"
                  sublabel={`${Object.keys(areaPcts).length} life areas`}
                />
              </div>
              <div className="hidden lg:block">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-xs font-semibold">7-day prayer rhythm</p>
                  <p className="text-xs text-muted-foreground">{weekAverage}% average</p>
                </div>
                <div className="mt-5 flex h-32 items-end gap-2" aria-label="Prayer consistency for the last seven days">
                  {weekPulse.map((day) => (
                    <div key={day.key} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2 text-center">
                      <div className="flex h-full items-end justify-center rounded-lg bg-ring-track/60 px-1">
                        <div
                          className={cn("w-full max-w-7 rounded-md bg-primary transition-all", day.isToday && "bg-indigo-glow")}
                          style={{ height: `${Math.max(5, day.value * 100)}%` }}
                          title={`${day.label}: ${Math.round(day.value * 100)}%`}
                        />
                      </div>
                      <span className={cn("text-[10px] text-muted-foreground", day.isToday && "font-bold text-primary")}>{day.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Stat label="Streak" value={`${countStreak()}d`} />
            <Stat label="Habits" value={`${habitsDone}/${habitsTotal || 0}`} />
            <Stat label="Study" value={`${study.minutes || 0}m`} />
          </div>
        </BentoCard>

        {/* Category rings */}
        <RingLink
          to="/muslim"
          value={muslimPct}
          label="Muslim"
          sub={`${prayersDone}/5 prayers`}
          icon={<Moon className="h-5 w-5" />}
        />
        <RingLink
          to="/knowledge"
          value={areaPcts.Study}
          label="Study"
          sub={`${study.minutes || 0}/${goals.study}m`}
          icon={<Clock className="h-5 w-5" />}
        />
        <RingLink
          to="/physical"
          value={physicalPct}
          label="Physical"
          sub={`${workoutsDone}/2 · ${nut.protein || 0}g`}
          icon={<Dumbbell className="h-5 w-5" />}
        />
        <RingLink
          to="/projects"
          value={projectsPct}
          label="Projects"
          sub={`${projectSteps.done}/${projectSteps.total} steps`}
          icon={<FolderKanban className="h-5 w-5" />}
        />

        {/* Top 5 priorities */}
        <BentoCard className="col-span-2 p-4 lg:order-5 lg:col-span-4 lg:p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Top 5 priorities today
            </p>
            <span className="text-xs text-muted-foreground">
              {priosDone}/{priorities.length || 5}
            </span>
          </div>
          {priorities.length === 0 ? (
            <Link
              to="/progress"
              className="mt-3 block rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground hover:bg-accent/30"
            >
              No priorities yet — set your 5 wins for today.
            </Link>
          ) : (
            <ol className="mt-3 space-y-1.5">
              {priorities.map((p, i) => (
                <li
                  key={p.id}
                  className={`flex items-center gap-2 rounded-lg border p-2 text-sm ${
                    p.done
                      ? "border-primary/40 bg-primary/10"
                      : "border-border bg-background"
                  }`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <span
                    className={`flex-1 ${p.done ? "line-through text-muted-foreground" : "font-medium"}`}
                  >
                    {p.text}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </BentoCard>

        {/* Quote of the day */}
        {quote && (
          <Link
            to="/knowledge"
            className="col-span-2 flex flex-col justify-center rounded-3xl border border-border bg-gradient-to-br from-primary/10 to-transparent p-4 transition-colors hover:from-primary/15 lg:order-2 lg:col-span-3 lg:min-h-[360px] lg:border-primary lg:from-primary lg:to-primary lg:p-6 lg:text-primary-foreground lg:hover:from-primary"
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-primary lg:text-xs lg:text-primary-foreground/75">
                Quote of the day
              </p>
              <QuoteIcon className="hidden size-8 text-primary-foreground/25 lg:block" />
            </div>
            <p className="mt-2 font-display text-lg leading-snug lg:mt-8 lg:text-2xl lg:leading-snug">&ldquo;{quote.text}&rdquo;</p>
            <p className="mt-1 text-xs text-muted-foreground lg:mt-5 lg:text-sm lg:text-primary-foreground/70">
              — {quote.author}
              {quote.category ? ` · ${quote.category}` : ""}
            </p>
            <span className="mt-6 hidden w-fit rounded-full border border-primary-foreground/25 px-4 py-2 text-xs font-semibold lg:inline-flex">Open knowledge →</span>
          </Link>
        )}

        {/* Area breakdown */}
        <BentoCard className="col-span-2 p-4 lg:order-6 lg:col-span-7 lg:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground lg:text-xs">
            Area breakdown
          </p>
          <div className="mt-3 space-y-2">
            <Bar label="Prayers" value={prayersDone / goals.prayers} detail={`${prayersDone}/5`} />
            <Bar
              label="Qur'an pages"
              value={Math.min(1, (muslim.quranPages || 0) / goals.quran)}
              detail={`${muslim.quranPages || 0}/${goals.quran}`}
            />
            <Bar
              label="Study"
              value={Math.min(1, (study.minutes || 0) / goals.study)}
              detail={`${study.minutes || 0}/${goals.study} min`}
            />
            <Bar
              label="Protein"
              value={Math.min(1, (nut.protein || 0) / goals.protein)}
              detail={`${nut.protein || 0}/${goals.protein} g`}
            />
            <Bar
              label="Water"
              value={Math.min(1, (nut.water || 0) / goals.water)}
              detail={`${((nut.water || 0) / 1000).toFixed(1)}/${goals.water / 1000} L`}
            />
            <Bar
              label="Top 5 priorities"
              value={areaPcts.Priorities}
              detail={`${priorities.filter((p) => p.done).length}/${priorities.length || 5}`}
            />
          </div>
        </BentoCard>

        {/* Finance recap */}
        <Link
          to="/finance"
          className="col-span-2 flex flex-col justify-center rounded-3xl border border-border bg-card p-4 transition-colors hover:bg-accent/20 lg:order-3 lg:col-span-4 lg:min-h-[360px] lg:p-6"
        >
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              <Wallet className="mr-1 inline h-3 w-3" /> Finance recap
            </p>
            <span className="text-xs text-primary">Open →</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center lg:hidden">
            <MiniFin label="Net worth" value={fmt(netWorth)} tone="primary" />
            <MiniFin
              label="Income (mo)"
              value={fmt(monthInc)}
              tone="success"
              icon={<TrendingUp className="h-3 w-3" />}
            />
            <MiniFin
              label="Expenses (mo)"
              value={fmt(monthExp)}
              tone="warn"
              icon={<TrendingDown className="h-3 w-3" />}
            />
          </div>
          <div className="mt-8 hidden lg:block">
            <p className="text-xs text-muted-foreground">Total net worth</p>
            <p className="mt-2 font-display text-4xl font-semibold tabular-nums text-primary">{fmt(netWorth)}</p>
            <div className="mt-7 grid grid-cols-2 gap-5">
              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><TrendingUp className="size-3.5 text-success" />Income this month</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums text-success">{fmt(monthInc)}</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><TrendingDown className="size-3.5 text-destructive" />Expenses this month</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums text-destructive">{fmt(monthExp)}</p>
              </div>
            </div>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-ring-track">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, monthInc > 0 ? (monthExp / monthInc) * 100 : monthExp > 0 ? 100 : 0)}%` }} />
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              {monthInc > 0 ? `${Math.round((monthExp / monthInc) * 100)}% of monthly income spent` : "Add income and expenses to see cash flow"}
            </p>
          </div>
          <div className="mt-2 flex items-baseline justify-between text-xs lg:mt-6 lg:border-t lg:border-border lg:pt-4 lg:text-sm">
            <span className="text-muted-foreground">Net this month</span>
            <span
              className={`font-semibold ${monthNet >= 0 ? "text-success" : "text-destructive"}`}
            >
              {monthNet >= 0 ? "+" : "−"}
              {fmt(monthNet)}
            </span>
          </div>
        </Link>

        {/* Reminders — task not done today */}
        {(() => {
          const pending: string[] = [];
          const missedPrayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"].filter(
            (k) => !(muslim as Record<string, unknown>)[k],
          );
          if (missedPrayers.length) pending.push(`${missedPrayers.length} prayer(s) left: ${missedPrayers.map(cap).join(", ")}`);
          const openPrios = priorities.filter((p) => !p.done);
          if (openPrios.length) pending.push(`${openPrios.length} priority left — ${openPrios[0].text}${openPrios.length > 1 ? " …" : ""}`);
          const openTodos = todos.filter((t) => !t.done);
          if (openTodos.length) pending.push(`${openTodos.length} to-do open`);
          if ((study.minutes || 0) < goals.study) pending.push(`Study ${goals.study - (study.minutes || 0)} more min`);
          if ((muslim.quranPages || 0) < goals.quran) pending.push(`Read ${goals.quran - (muslim.quranPages || 0)} more Qur'an page(s)`);
          if (habitsTotal && habitsDone < habitsTotal) pending.push(`${habitsTotal - habitsDone} habit(s) left`);
          if (!pending.length) {
            return (
              <BentoCard className="col-span-2 border-primary/30 bg-primary/5 p-4 lg:order-7 lg:col-span-5">
                <p className="text-sm font-semibold text-primary">✓ Everything done for today — MashaAllah.</p>
              </BentoCard>
            );
          }
          return (
            <BentoCard className="col-span-2 p-4 lg:order-7 lg:col-span-5 lg:p-5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground lg:text-xs">
                Not done yet
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {pending.slice(0, 5).map((t, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </BentoCard>
          );
        })()}

        {/* Progress over time */}
        <BentoCard className="col-span-2 p-4 lg:order-8 lg:col-span-12 lg:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground lg:text-xs">
            Progress over time
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Rollup label="Yesterday" value={`${Math.round(rollup.yesterday * 100)}%`} sub="prayers" />
            <Rollup label="This week" value={`${Math.round(rollup.week * 100)}%`} sub={`${rollup.weekDays} days`} />
            <Rollup label="This month" value={`${Math.round(rollup.month * 100)}%`} sub={`${rollup.monthDays} days`} />
            <Rollup label="This year" value={`${Math.round(rollup.year * 100)}%`} sub={`${rollup.yearDays} days`} />
          </div>
        </BentoCard>

        {/* Jump to */}
        <BentoCard className="col-span-2 p-4 md:col-span-4 lg:order-9 lg:col-span-12 lg:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Jump to
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                { to: "/muslim", label: "Muslim" },
                { to: "/progress", label: "Progress" },
                { to: "/physical", label: "Physical" },
                { to: "/knowledge", label: "Knowledge" },
                { to: "/finance", label: "Finance" },
                { to: "/projects", label: "Projects" },
                { to: "/schedule", label: "Schedule" },
                { to: "/programs", label: "Programs" },
              ] as const
            ).map((j) => (
              <Link
                key={j.to}
                to={j.to}
                className="rounded-xl border border-border bg-background px-3 py-2 text-center text-sm font-medium transition-colors hover:bg-accent/40"
              >
                {j.label} →
              </Link>
            ))}
          </div>
        </BentoCard>
      </div>

      <DataControls />

      <p className="text-center text-[10px] text-muted-foreground">
        The Architect · Your private workspace
      </p>
    </div>
    </>
  );
}

function RingLink({
  to,
  value,
  label,
  sub,
  icon,
}: {
  to: "/muslim" | "/knowledge" | "/physical" | "/projects";
  value: number;
  label: string;
  sub: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className="col-span-1 focus:outline-none lg:order-4 lg:col-span-2 lg:flex lg:min-h-[170px] lg:items-center lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-4 lg:shadow-[0_18px_50px_-38px_var(--color-navy)] lg:transition-colors lg:hover:border-primary/30"
    >
      <ProgressRing value={value} label={label} sublabel={sub} icon={icon} />
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background px-2 py-2">
      <div className="font-display text-lg font-bold tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function MiniFin({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone: "primary" | "success" | "warn";
  icon?: React.ReactNode;
}) {
  const color =
    tone === "success"
      ? "text-success"
      : tone === "warn"
        ? "text-destructive"
        : "text-primary";
  return (
    <div className="rounded-lg border border-border bg-background p-2">
      <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon && <span className={color}>{icon}</span>}
        {label}
      </div>
      <div className={`mt-0.5 font-display text-base font-bold tabular-nums ${color}`}>
        {value}
      </div>
    </div>
  );
}

function Bar({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{detail}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function countStreak(): number {
  if (typeof window === "undefined") return 0;
  let n = 0;
  const d = new Date();
  for (let i = 0; i < 400; i++) {
    const key = `muslim:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) break;
    try {
      const v = JSON.parse(raw) as MuslimDay;
      const ok = ["fajr", "dhuhr", "asr", "maghrib", "isha"].every(
        (k) => (v as Record<string, unknown>)[k],
      );
      if (!ok) break;
    } catch {
      break;
    }
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function historicalRollup() {
  if (typeof window === "undefined") return { yesterday: 0, week: 0, weekDays: 0, month: 0, monthDays: 0, year: 0, yearDays: 0 };
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7));

  const readDay = (d: Date): number | null => {
    const key = `muslim:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    try {
      const v = JSON.parse(raw) as MuslimDay;
      const done = ["fajr", "dhuhr", "asr", "maghrib", "isha"].filter(
        (k) => (v as Record<string, unknown>)[k],
      ).length;
      return done / 5;
    } catch {
      return null;
    }
  };

  const range = (start: Date, end: Date) => {
    let total = 0;
    let count = 0;
    const d = new Date(start);
    while (d < end) {
      const v = readDay(d);
      if (v !== null) {
        total += v;
        count++;
      }
      d.setDate(d.getDate() + 1);
    }
    return { avg: count ? total / count : 0, days: count };
  };

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const y = readDay(yesterday) ?? 0;
  const wk = range(weekStart, now);
  const mo = range(monthStart, now);
  const yr = range(yearStart, now);

  return {
    yesterday: y,
    week: wk.avg, weekDays: wk.days,
    month: mo.avg, monthDays: mo.days,
    year: yr.avg, yearDays: yr.days,
  };
}

function prayerWeekPulse() {
  const days: { key: string; label: string; value: number; isToday: boolean }[] = [];
  if (typeof window === "undefined") return days;
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    let value = 0;
    const raw = window.localStorage.getItem(`muslim:${key}`);
    if (raw) {
      try {
        const record = JSON.parse(raw) as MuslimDay;
        value = ["fajr", "dhuhr", "asr", "maghrib", "isha"].filter(
          (prayer) => (record as Record<string, unknown>)[prayer],
        ).length / 5;
      } catch {
        value = 0;
      }
    }
    days.push({
      key,
      label: date.toLocaleDateString(undefined, { weekday: "narrow" }),
      value,
      isToday: offset === 0,
    });
  }
  return days;
}

function Rollup({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-bold tabular-nums text-primary">{value}</div>
      <div className="text-[10px] text-muted-foreground">{sub}</div>
    </div>
  );
}

function BentoCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card transition-colors hover:border-primary/20 lg:shadow-[0_18px_50px_-38px_var(--color-navy)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Fresh-start controls delete app records through the synchronized store. */
function DataControls() {
  const wipe = (predicate: (key: string) => boolean, message: string) => {
    if (!confirm(message)) return;
    appKeys().filter(predicate).forEach(removeItem);
  };

  const today = todayKey();

  return (
    <section className="rounded-3xl border border-border bg-card p-4 lg:rounded-[1.75rem] lg:p-6">
      <h2 className="font-display text-lg font-semibold">Fresh start</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Resets apply across your devices. Your Google account and theme are kept.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline"
          onClick={() =>
            wipe((k) => k.includes(today), "Clear everything logged today across your devices?")
          }
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-accent"
        >
          Reset today
        </Button>
        <Button variant="outline"
          onClick={() =>
            wipe(
              (k) => /^\d{4}-\d{2}-\d{2}$/.test(k.split(":").pop() ?? ""),
              "Reset all daily stats and streaks? Your habits, systems, budgets and lists stay.",
            )
          }
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-accent"
        >
          Reset all stats
        </Button>
        <Button variant="destructive"
          onClick={() =>
            wipe(
              () => true,
              "Erase ALL synced app records across your devices? This cannot be undone. Your Google account is kept.",
            )
          }
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/20"
        >
          Erase everything
        </Button>
      </div>
    </section>
  );
}
