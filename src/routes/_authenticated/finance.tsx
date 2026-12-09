import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { FinanceAnalytics } from "@/components/FinanceAnalytics";
import { useMemo, useState } from "react";
import { useStore, uid } from "@/lib/store";
import {
  PillToggle,
  SectionCard,
} from "@/routes/_authenticated/muslim";
import {
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  LineChart,
  LayoutGrid,
  CalendarClock,
  CreditCard,
  Receipt,
  Banknote,
  Target,
  CalendarRange,
  HandCoins,
} from "lucide-react";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";
import { BillsSection, DebtsSection, ZakatSection, HealthScore, RuleSplit, type Bill, type Debt } from "@/components/FinanceTools";

export type Account = { id: string; name: string; type: "Cash" | "Bank" | "Savings" | "Investment"; balance: number };
export type BudgetCategory = { id: string; name: string; monthly: number };
export type Expense = {
  id: string;
  date: string;
  amount: number;
  category: string;
  /** Detail type: Subscription, Utility, One-off… */
  kind?: string;
  recurring?: boolean;
  note?: string;
};
export const EXPENSE_KINDS = [
  "One-off",
  "Subscription",
  "Utilities",
  "Rent / Housing",
  "Groceries",
  "Transport",
  "Health",
  "Family",
  "Sadaqah / Zakat",
  "Debt / Loan",
  "Leisure",
  "Other",
];
export type Income = { id: string; date: string; amount: number; source: string };
export type Investment = { id: string; symbol: string; name: string; shares: number; avgPrice: number; current: number };
export type SavingsGoal = {
  id: string;
  name: string;
  target: number;
  saved: number;
  /** Planned monthly contribution */
  monthly?: number;
  deadline?: string;
  note?: string;
};

const DEFAULT_ACCOUNTS: Account[] = [
  { id: "a1", name: "Cash", type: "Cash", balance: 0 },
  { id: "a2", name: "Main Bank", type: "Bank", balance: 0 },
  { id: "a3", name: "Savings", type: "Savings", balance: 0 },
];

const DEFAULT_BUDGET: BudgetCategory[] = [
  { id: "b1", name: "Housing / Rent", monthly: 0 },
  { id: "b2", name: "Groceries", monthly: 0 },
  { id: "b3", name: "Transport", monthly: 0 },
  { id: "b4", name: "Utilities", monthly: 0 },
  { id: "b5", name: "Sadaqah / Zakat", monthly: 0 },
  { id: "b6", name: "Eating out", monthly: 0 },
  { id: "b7", name: "Subscriptions", monthly: 0 },
  { id: "b8", name: "Personal", monthly: 0 },
];

export const Route = createFileRoute("/_authenticated/finance")({
  ssr: false,
  head: () => pageHead("Finance", "Manage accounts, budgets, expenses, income, savings, and financial plans in The Architect."),
  component: FinancePage,
});

const FIN_TABS = [
  { id: "Overview", label: "Overview", icon: LayoutGrid },
  { id: "Budget", label: "Budget", icon: Target },
  { id: "Expenses", label: "Expenses", icon: Receipt },
  { id: "Income", label: "Income", icon: Banknote },
  { id: "Bills", label: "Bills", icon: CalendarClock },
  { id: "Debts", label: "Debts", icon: CreditCard },
  { id: "Savings", label: "Savings", icon: PiggyBank },
  { id: "Investments", label: "Invest", icon: LineChart },
  { id: "Zakat", label: "Zakat", icon: HandCoins },
  { id: "Year", label: "Year", icon: CalendarRange },
] as const satisfies readonly ModuleTab<string>[];

type Tab = (typeof FIN_TABS)[number]["id"];

function FinancePage() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [accounts, setAccounts] = useStore<Account[]>("fin:accounts", DEFAULT_ACCOUNTS);
  const [budget, setBudget] = useStore<BudgetCategory[]>("fin:budget", DEFAULT_BUDGET);
  const [expenses, setExpenses] = useStore<Expense[]>("fin:expenses", []);
  const [incomes, setIncomes] = useStore<Income[]>("fin:incomes", []);
  const [investments, setInvestments] = useStore<Investment[]>("fin:invest", []);
  const [goals, setGoals] = useStore<SavingsGoal[]>("fin:goals", []);
  const [currency, setCurrency] = useStore<string>("fin:currency", "$");
  const [bills] = useStore<Bill[]>("fin:bills", []);
  const [debts] = useStore<Debt[]>("fin:debts", []);

  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const monthExp = expenses.filter((e) => e.date.startsWith(monthKey));
  const monthInc = incomes.filter((e) => e.date.startsWith(monthKey));
  const totalExp = monthExp.reduce((s, e) => s + e.amount, 0);
  const totalInc = monthInc.reduce((s, e) => s + e.amount, 0);
  const netWorth = accounts.reduce((s, a) => s + a.balance, 0) +
    investments.reduce((s, i) => s + i.shares * i.current, 0);
  const budgetTotal = budget.reduce((s, b) => s + b.monthly, 0);
  const savingsRate = totalInc > 0 ? (totalInc - totalExp) / totalInc : 0;
  const fixedMonthly = bills.reduce(
    (s, b) => s + (b.cadence === "Yearly" ? b.amount / 12 : b.amount),
    0,
  );
  const liquid = accounts
    .filter((a) => a.type !== "Investment")
    .reduce((s, a) => s + a.balance, 0);
  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);

  const fmt = (n: number) => `${currency}${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

  return (
    <div className="px-5 py-4 space-y-5">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Finance</h1>
          <p className="text-sm text-muted-foreground">
            Budget, expenses, savings & portfolio
          </p>
        </div>
        <select
          aria-label="Display currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="rounded-md border border-input bg-background px-2 py-1 text-sm"
        >
          {["$", "€", "£", "¥", "₹", "د.إ", "﷼", "MAD", "CAD"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </header>

      <ModuleTabs tabs={FIN_TABS} active={tab} onChange={setTab} ariaLabel="Finance sections" />

      {tab === "Bills" && <BillsSection fmt={fmt} currency={currency} />}
      {tab === "Debts" && <DebtsSection fmt={fmt} currency={currency} />}
      {tab === "Zakat" && <ZakatSection fmt={fmt} currency={currency} />}


      {tab === "Overview" && (
        <>
          <FinanceAnalytics accounts={accounts} expenses={expenses} incomes={incomes} budget={budget} bills={bills} netWorth={netWorth} savingsRate={savingsRate} fmt={fmt} onAction={setTab} />
          <div className="space-y-5 md:hidden">
          <section className="grid grid-cols-2 gap-1.5">
            <BigStat icon={<Wallet className="h-4 w-4" />} label="Net worth" value={fmt(netWorth)} tone="primary" />
            <BigStat icon={<PiggyBank className="h-4 w-4" />} label="Savings rate" value={`${Math.round(savingsRate * 100)}%`} tone={savingsRate >= 0.2 ? "success" : "warn"} />
            <BigStat icon={<TrendingUp className="h-4 w-4" />} label="Month income" value={fmt(totalInc)} tone="success" />
            <BigStat icon={<TrendingDown className="h-4 w-4" />} label="Month expenses" value={fmt(totalExp)} tone="warn" />
          </section>

          <SectionCard title="Cash flow this month">
            <div className="text-sm">
              <div className="flex justify-between">
                <span>Income</span>
                <span className="font-semibold text-success">+{fmt(totalInc)}</span>
              </div>
              <div className="flex justify-between">
                <span>Expenses</span>
                <span className="font-semibold text-destructive">−{fmt(totalExp)}</span>
              </div>
              <hr className="my-2 border-border" />
              <div className="flex justify-between text-base font-semibold">
                <span>Net</span>
                <span className={totalInc - totalExp >= 0 ? "text-success" : "text-destructive"}>
                  {fmt(totalInc - totalExp)}
                </span>
              </div>
            </div>
          </SectionCard>

          </div>
          <div className="finance-secondary space-y-5">
          <HealthScore
            income={totalInc}
            expenses={totalExp}
            fixed={fixedMonthly}
            liquid={liquid}
            debt={totalDebt}
            savingsRate={savingsRate}
            fmt={fmt}
          />

          <RuleSplit income={totalInc} fmt={fmt} />

          <SectionCard title="Fixed vs variable">
            <div className="flex justify-between text-sm">
              <span>Fixed commitments (bills)</span>
              <span className="font-semibold tabular-nums">{fmt(fixedMonthly)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Variable spend this month</span>
              <span className="font-semibold tabular-nums">
                {fmt(Math.max(0, totalExp - fixedMonthly))}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Safe-to-spend left</span>
              <span
                className={`font-semibold tabular-nums ${
                  totalInc - totalExp - fixedMonthly >= 0 ? "text-success" : "text-destructive"
                }`}
              >
                {fmt(totalInc - totalExp - fixedMonthly)}
              </span>
            </div>
          </SectionCard>


          <SectionCard title="Treasury projection (12 months)">
            <p className="text-xs text-muted-foreground">
              Based on this month's net cash flow, forecasting linear growth.
            </p>
            <TreasuryProjection base={netWorth} monthlyNet={totalInc - totalExp} fmt={fmt} />
          </SectionCard>

          <div id="finance-accounts" className="scroll-mt-28">
          <SectionCard title="Accounts">
            <ul className="space-y-2">
              {accounts.map((a) => (
                <AccountRow
                  key={a.id}
                  a={a}
                  fmt={fmt}
                  onEdit={(patch) =>
                    setAccounts((l) => l.map((x) => (x.id === a.id ? { ...x, ...patch } : x)))
                  }
                  onDelete={() =>
                    confirm(`Delete ${a.name}?`) &&
                    setAccounts((l) => l.filter((x) => x.id !== a.id))
                  }
                />
              ))}
            </ul>
            <button
              onClick={() =>
                setAccounts((l) => [
                  ...l,
                  { id: uid(), name: "New account", type: "Bank", balance: 0 },
                ])
              }
              className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground sm:w-auto"
            >
              <Plus className="h-3 w-3" /> Add account
            </button>
          </SectionCard>
          </div>
          </div>
        </>
      )}

      {tab === "Year" && (
        <YearSection expenses={expenses} incomes={incomes} fmt={fmt} />
      )}

      {tab === "Budget" && (
        <SectionCard
          title={`Monthly budget · ${fmt(budgetTotal)}`}
          right={
            <button
              onClick={() =>
                setBudget((l) => [...l, { id: uid(), name: "New category", monthly: 0 }])
              }
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs"
            >
              <Plus className="h-3 w-3" /> Add
            </button>
          }
        >
          <ul className="space-y-2">
            {budget.map((b) => {
              const spent = monthExp
                .filter((e) => e.category === b.name)
                .reduce((s, e) => s + e.amount, 0);
              const pct = b.monthly > 0 ? spent / b.monthly : 0;
              const overspent = pct > 1;
              return (
                <li key={b.id} className="rounded-xl border border-border bg-card p-2">
                  <div className="flex items-start justify-between gap-1.5">
                    <input
                      value={b.name}
                      onChange={(e) =>
                        setBudget((l) =>
                          l.map((x) => (x.id === b.id ? { ...x, name: e.target.value } : x)),
                        )
                      }
                      className="min-w-0 flex-1 truncate rounded-md border border-transparent bg-transparent px-1 py-1 text-sm font-semibold hover:border-input focus:border-input focus:bg-background"
                    />
                    <button
                      onClick={() =>
                        confirm(`Delete ${b.name}?`) &&
                        setBudget((l) => l.filter((x) => x.id !== b.id))
                      }
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      aria-label="Delete category"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between text-[11px]">
                        <span className={`truncate tabular-nums ${overspent ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
                          Spent {fmt(spent)} / {fmt(b.monthly)}
                        </span>
                        <span className="ml-2 shrink-0 tabular-nums text-muted-foreground">
                          {Math.round(pct * 100)}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
                        <div
                          className={`h-full transition-all ${overspent ? "bg-destructive" : "bg-primary"}`}
                          style={{ width: `${Math.min(100, pct * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 rounded-md border border-input bg-background px-2">
                      <span className="text-xs text-muted-foreground">{currency}</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={b.monthly || ""}
                        placeholder="0"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          setBudget((l) =>
                            l.map((x) =>
                              x.id === b.id ? { ...x, monthly: Number(e.target.value) || 0 } : x,
                            ),
                          )
                        }
                        className="w-16 border-0 bg-transparent py-1.5 text-right text-sm font-semibold tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      )}

      {tab === "Expenses" && (
        <ExpensesSection
          expenses={expenses}
          setExpenses={setExpenses}
          budget={budget}
          currency={currency}
          fmt={fmt}
        />
      )}

      {tab === "Income" && (
        <IncomeSection
          incomes={incomes}
          setIncomes={setIncomes}
          currency={currency}
          fmt={fmt}
        />
      )}

      {tab === "Savings" && (
        <SavingsSection goals={goals} setGoals={setGoals} currency={currency} fmt={fmt} />
      )}

      {tab === "Investments" && (
        <InvestmentsSection investments={investments} setInvestments={setInvestments} fmt={fmt} />
      )}
    </div>
  );
}

function BigStat({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "primary" | "success" | "warn";
}) {
  const color =
    tone === "success"
      ? "text-success"
      : tone === "warn"
        ? "text-destructive"
        : "text-primary";
  return (
    <div className="rounded-2xl border border-border bg-card p-2">
      <div className={`flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted-foreground`}>
        <span className={color}>{icon}</span>
        {label}
      </div>
      <div className={`mt-1 font-display text-xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

function AccountRow({
  a,
  fmt,
  onEdit,
  onDelete,
}: {
  a: Account;
  fmt: (n: number) => string;
  onEdit: (patch: Partial<Account>) => void;
  onDelete: () => void;
}) {
  return (
    <li className="rounded-xl border border-border bg-background p-3">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_2.5rem] gap-2 sm:grid-cols-[minmax(0,1.4fr)_minmax(7rem,.7fr)_minmax(8rem,.8fr)_2.5rem] sm:items-end">
        <label className="min-w-0">
          <span className="mb-1 block text-[10px] font-semibold uppercase text-muted-foreground">Account</span>
          <input value={a.name} onChange={(e) => onEdit({ name: e.target.value })} className="h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm font-medium" />
        </label>
        <button onClick={onDelete} aria-label={`Delete ${a.name}`} className="mt-5 grid h-10 w-10 place-items-center rounded-md text-destructive hover:bg-destructive/10 sm:order-last">
          <Trash2 className="h-4 w-4" />
        </button>
        <label className="min-w-0">
          <span className="mb-1 block text-[10px] font-semibold uppercase text-muted-foreground">Type</span>
          <select value={a.type} onChange={(e) => onEdit({ type: e.target.value as Account["type"] })} className="h-10 w-full min-w-0 rounded-md border border-input bg-card px-2 text-sm">
            {["Cash", "Bank", "Savings", "Investment"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="min-w-0">
          <span className="mb-1 block text-[10px] font-semibold uppercase text-muted-foreground">Balance</span>
          <input type="number" inputMode="decimal" value={a.balance || ""} onFocus={(e) => e.target.select()} onChange={(e) => onEdit({ balance: Number(e.target.value) || 0 })} className="h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-right text-sm font-semibold tabular-nums" />
        </label>
      </div>
      <p className="mt-2 text-right text-xs font-semibold tabular-nums text-primary">{fmt(a.balance)}</p>
    </li>
  );
}

function TreasuryProjection({
  base,
  monthlyNet,
  fmt,
}: {
  base: number;
  monthlyNet: number;
  fmt: (n: number) => string;
}) {
  const points = useMemo(
    () => Array.from({ length: 13 }, (_, i) => base + monthlyNet * i),
    [base, monthlyNet],
  );
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(1, max - min);
  const w = 300;
  const h = 100;
  const path = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <path d={path} fill="none" stroke="var(--color-primary)" strokeWidth="2" />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Now: {fmt(base)}</span>
        <span>+12mo: {fmt(points[12])}</span>
      </div>
    </div>
  );
}

function ExpensesSection({
  expenses,
  setExpenses,
  budget,
  currency,
  fmt,
}: {
  expenses: Expense[];
  setExpenses: (u: Expense[] | ((p: Expense[]) => Expense[])) => void;
  budget: BudgetCategory[];
  currency: string;
  fmt: (n: number) => string;
}) {
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState(budget[0]?.name || "");
  const [kind, setKind] = useState(EXPENSE_KINDS[0]);
  const [recurring, setRecurring] = useState(false);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const inMonth = expenses.filter((e) => e.date.startsWith(month));
  const monthTotal = inMonth.reduce((s, e) => s + e.amount, 0);
  const byKind = groupSum(inMonth, (e) => e.kind || "One-off");
  const byCategory = groupSum(inMonth, (e) => e.category || "Uncategorised");
  const recurringTotal = inMonth
    .filter((e) => e.recurring || e.kind === "Subscription")
    .reduce((s, e) => s + e.amount, 0);

  return (
    <>
      <SectionCard title="Log expense">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-[100px_1fr_1fr_1fr_auto]">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {currency}
            </span>
            <input
              type="number"
              value={amount || ""}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              placeholder="Amount"
              className="w-full rounded-md border border-input bg-background pl-10 pr-2 py-2 text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Budget category"
            className="min-w-0 rounded-md border border-input bg-background px-2 py-2 text-sm"
          >
            {budget.map((b) => (
              <option key={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            aria-label="Expense type"
            className="min-w-0 rounded-md border border-input bg-background px-2 py-2 text-sm"
          >
            {EXPENSE_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 rounded-md border border-input bg-background px-2 py-2 text-xs">
            <input
              type="checkbox"
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
            />
            Recurring monthly
          </label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note"
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <button
            onClick={() => {
              if (amount <= 0 || !category) return;
              setExpenses((l) => [
                ...l,
                { id: uid(), date, amount, category, kind, recurring, note },
              ]);
              setAmount(0);
              setNote("");
            }}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="Monthly breakdown"
        right={
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Month"
            className="rounded-md border border-input bg-background px-2 py-1 text-xs"
          />
        }
      >
        <div className="grid grid-cols-3 gap-1.5">
          <BigStat icon={<TrendingDown className="h-4 w-4" />} label="Total" value={fmt(monthTotal)} tone="warn" />
          <BigStat icon={<TrendingDown className="h-4 w-4" />} label="Recurring" value={fmt(recurringTotal)} tone="primary" />
          <BigStat icon={<Wallet className="h-4 w-4" />} label="Entries" value={String(inMonth.length)} tone="primary" />
        </div>
        <div className="mt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            By type
          </p>
          <BreakdownBars rows={byKind} total={monthTotal} fmt={fmt} />
        </div>
        <div className="mt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            By category
          </p>
          <BreakdownBars rows={byCategory} total={monthTotal} fmt={fmt} />
        </div>
      </SectionCard>

      <SectionCard title={`All expenses · ${expenses.length}`}>
        {sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground">No expenses logged yet.</p>
        ) : (
          <ul className="space-y-1">
            {sorted.slice(0, 50).map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium">
                    {e.category}
                    {e.note ? <span className="text-muted-foreground"> · {e.note}</span> : null}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {e.date} · {e.kind || "One-off"}
                    {e.recurring ? " · recurring" : ""}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-destructive">−{fmt(e.amount)}</span>
                  <button
                    onClick={() => setExpenses((l) => l.filter((x) => x.id !== e.id))}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}

function IncomeSection({
  incomes,
  setIncomes,
  currency,
  fmt,
}: {
  incomes: Income[];
  setIncomes: (u: Income[] | ((p: Income[]) => Income[])) => void;
  currency: string;
  fmt: (n: number) => string;
}) {
  const [amount, setAmount] = useState(0);
  const [source, setSource] = useState("Salary");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const sorted = [...incomes].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <SectionCard title="Log income">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-[100px_1fr_1fr_auto]">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <input
            type="number"
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value) || 0)}
            placeholder={`Amount (${currency})`}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Source"
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <button
            onClick={() => {
              if (amount > 0) {
                setIncomes((l) => [...l, { id: uid(), date, amount, source }]);
                setAmount(0);
              }
            }}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </SectionCard>

      <SectionCard title={`Income log · ${incomes.length}`}>
        {sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground">No income logged yet.</p>
        ) : (
          <ul className="space-y-1">
            {sorted.slice(0, 50).map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <div>
                  <div className="font-medium">{e.source}</div>
                  <div className="text-xs text-muted-foreground">{e.date}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-success">+{fmt(e.amount)}</span>
                  <button
                    onClick={() => setIncomes((l) => l.filter((x) => x.id !== e.id))}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}

function SavingsSection({
  goals,
  setGoals,
  currency,
  fmt,
}: {
  goals: SavingsGoal[];
  setGoals: (u: SavingsGoal[] | ((p: SavingsGoal[]) => SavingsGoal[])) => void;
  currency: string;
  fmt: (n: number) => string;
}) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState(1000);

  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const monthlyPlan = goals.reduce((s, g) => s + (g.monthly || 0), 0);
  const remaining = Math.max(0, totalTarget - totalSaved);
  const etaMonths = monthlyPlan > 0 ? Math.ceil(remaining / monthlyPlan) : null;

  return (
    <>
    <section className="grid grid-cols-2 gap-1.5">
      <BigStat icon={<PiggyBank className="h-4 w-4" />} label="Saved" value={fmt(totalSaved)} tone="success" />
      <BigStat icon={<Wallet className="h-4 w-4" />} label="Target" value={fmt(totalTarget)} tone="primary" />
      <BigStat icon={<TrendingUp className="h-4 w-4" />} label="Monthly plan" value={fmt(monthlyPlan)} tone="primary" />
      <BigStat
        icon={<TrendingUp className="h-4 w-4" />}
        label="Goals reached"
        value={`${goals.filter((g) => g.target > 0 && g.saved >= g.target).length}/${goals.length}`}
        tone="success"
      />
    </section>

    <SectionCard title="Overall savings progress">
      <div className="flex items-baseline justify-between text-xs text-muted-foreground">
        <span>
          {fmt(totalSaved)} of {fmt(totalTarget)}
        </span>
        <span className="tabular-nums">
          {totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0}%
        </span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--ring-track)]">
        <div
          className="h-full bg-primary transition-all"
          style={{
            width: `${totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0}%`,
          }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {etaMonths === null
          ? "Set a monthly contribution on each goal to project your finish date."
          : `At ${fmt(monthlyPlan)}/month you reach every goal in ~${etaMonths} month${etaMonths === 1 ? "" : "s"}.`}
      </p>
    </SectionCard>

    <SectionCard
      title="Savings goals"
      right={
        <div className="flex items-center gap-1">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Goal name"
            className="w-28 rounded-md border border-input bg-background px-2 py-1 text-xs"
          />
          <input
            type="number"
            value={target || ""}
            onChange={(e) => setTarget(Number(e.target.value) || 0)}
            className="w-20 rounded-md border border-input bg-background px-2 py-1 text-xs"
          />
          <button
            onClick={() => {
              if (name.trim()) {
                setGoals((l) => [...l, { id: uid(), name: name.trim(), target, saved: 0 }]);
                setName("");
                setTarget(1000);
              }
            }}
            className="rounded-md bg-primary p-1.5 text-primary-foreground"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      }
    >
      {goals.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Start with Hajj, Emergency fund, House deposit…
        </p>
      ) : (
        <ul className="space-y-2">
          {goals.map((g) => {
            const pct = g.target > 0 ? g.saved / g.target : 0;
            return (
              <li key={g.id} className="rounded-xl border border-border bg-background p-2">
                <div className="flex items-center gap-1.5">
                  <input
                    value={g.name}
                    onChange={(e) =>
                      setGoals((l) =>
                        l.map((x) => (x.id === g.id ? { ...x, name: e.target.value } : x)),
                      )
                    }
                    className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm font-medium"
                  />
                  <button
                    onClick={() =>
                      confirm(`Delete "${g.name}"?`) &&
                      setGoals((l) => l.filter((x) => x.id !== g.id))
                    }
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs">
                  <span className="text-muted-foreground">{currency}</span>
                  <input
                    type="number"
                    value={g.saved || ""}
                    onChange={(e) =>
                      setGoals((l) =>
                        l.map((x) =>
                          x.id === g.id ? { ...x, saved: Number(e.target.value) || 0 } : x,
                        ),
                      )
                    }
                    className="w-24 rounded-md border border-input bg-background px-2 py-1 text-sm"
                  />
                  <span className="text-muted-foreground">/ {fmt(g.target)} · {Math.round(pct * 100)}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
                  <div className="h-full bg-primary" style={{ width: `${Math.min(100, pct * 100)}%` }} />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                    Monthly plan ({currency})
                    <input
                      type="number"
                      value={g.monthly || ""}
                      placeholder="0"
                      onChange={(e) =>
                        setGoals((l) =>
                          l.map((x) =>
                            x.id === g.id
                              ? { ...x, monthly: Number(e.target.value) || 0 }
                              : x,
                          ),
                        )
                      }
                      className="rounded-md border border-input bg-background px-2 py-1 text-sm tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                    Target date
                    <input
                      type="date"
                      value={g.deadline || ""}
                      onChange={(e) =>
                        setGoals((l) =>
                          l.map((x) =>
                            x.id === g.id ? { ...x, deadline: e.target.value } : x,
                          ),
                        )
                      }
                      className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                    />
                  </label>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {g.monthly
                    ? `${Math.ceil(Math.max(0, g.target - g.saved) / g.monthly)} month(s) to go at ${fmt(g.monthly)}/mo`
                    : "Add a monthly plan to see your finish date."}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
    </>
  );
}

function groupSum<T>(rows: T[], key: (r: T) => string): [string, number][] {
  const map = new Map<string, number>();
  rows.forEach((r) => {
    const k = key(r);
    const amount = (r as unknown as { amount: number }).amount || 0;
    map.set(k, (map.get(k) || 0) + amount);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

function BreakdownBars({
  rows,
  total,
  fmt,
}: {
  rows: [string, number][];
  total: number;
  fmt: (n: number) => string;
}) {
  if (!rows.length)
    return <p className="mt-1 text-sm text-muted-foreground">Nothing logged for this month.</p>;
  return (
    <ul className="mt-2 space-y-2">
      {rows.map(([label, amount]) => {
        const pct = total > 0 ? amount / total : 0;
        return (
          <li key={label}>
            <div className="flex items-baseline justify-between gap-1.5 text-xs">
              <span className="min-w-0 truncate">{label}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {fmt(amount)} · {Math.round(pct * 100)}%
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
              <div className="h-full bg-primary" style={{ width: `${pct * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Year view: month-by-month earnings vs expenses with totals and averages. */
function YearSection({
  expenses,
  incomes,
  fmt,
}: {
  expenses: Expense[];
  incomes: Income[];
  fmt: (n: number) => string;
}) {
  const years = useMemo(() => {
    const set = new Set<string>([String(new Date().getFullYear())]);
    [...expenses, ...incomes].forEach((r) => r.date && set.add(r.date.slice(0, 4)));
    return [...set].sort().reverse();
  }, [expenses, incomes]);
  const [year, setYear] = useState(years[0]);

  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const key = `${year}-${String(i + 1).padStart(2, "0")}`;
      const inc = incomes
        .filter((e) => e.date.startsWith(key))
        .reduce((s, e) => s + e.amount, 0);
      const exp = expenses
        .filter((e) => e.date.startsWith(key))
        .reduce((s, e) => s + e.amount, 0);
      return {
        key,
        label: new Date(`${key}-01T00:00:00`).toLocaleDateString(undefined, {
          month: "short",
        }),
        inc,
        exp,
      };
    });
  }, [expenses, incomes, year]);

  const active = months.filter((m) => m.inc > 0 || m.exp > 0);
  const totalInc = months.reduce((s, m) => s + m.inc, 0);
  const totalExp = months.reduce((s, m) => s + m.exp, 0);
  const net = totalInc - totalExp;
  const max = Math.max(1, ...months.map((m) => Math.max(m.inc, m.exp)));
  const best = active.slice().sort((a, b) => b.inc - b.exp - (a.inc - a.exp))[0];
  const worst = active.slice().sort((a, b) => a.inc - a.exp - (b.inc - b.exp))[0];
  const avgInc = active.length ? totalInc / active.length : 0;
  const avgExp = active.length ? totalExp / active.length : 0;

  return (
    <>
      <section className="grid grid-cols-2 gap-1.5">
        <BigStat icon={<TrendingUp className="h-4 w-4" />} label={`Earnings ${year}`} value={fmt(totalInc)} tone="success" />
        <BigStat icon={<TrendingDown className="h-4 w-4" />} label={`Expenses ${year}`} value={fmt(totalExp)} tone="warn" />
        <BigStat icon={<Wallet className="h-4 w-4" />} label="Net saved" value={fmt(net)} tone={net >= 0 ? "success" : "warn"} />
        <BigStat
          icon={<PiggyBank className="h-4 w-4" />}
          label="Savings rate"
          value={`${totalInc > 0 ? Math.round((net / totalInc) * 100) : 0}%`}
          tone={net >= 0 ? "success" : "warn"}
        />
      </section>

      <SectionCard
        title="Month by month"
        right={
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-label="Year"
            className="rounded-md border border-input bg-background px-2 py-1 text-xs"
          >
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        }
      >
        <ul className="space-y-2">
          {months.map((m) => {
            const mNet = m.inc - m.exp;
            return (
              <li key={m.key} className="rounded-xl border border-border bg-background p-2.5">
                <div className="flex items-baseline justify-between gap-1.5 text-xs">
                  <span className="font-semibold uppercase tracking-wider">{m.label}</span>
                  <span className={`shrink-0 tabular-nums font-semibold ${mNet >= 0 ? "text-success" : "text-destructive"}`}>
                    {mNet >= 0 ? "+" : "−"}
                    {fmt(Math.abs(mNet))}
                  </span>
                </div>
                <div className="mt-1.5 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-10 shrink-0 text-[10px] uppercase text-muted-foreground">In</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--ring-track)]">
                      <div className="h-full bg-success" style={{ width: `${(m.inc / max) * 100}%` }} />
                    </div>
                    <span className="w-16 shrink-0 text-right text-[10px] tabular-nums text-muted-foreground">
                      {fmt(m.inc)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-10 shrink-0 text-[10px] uppercase text-muted-foreground">Out</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--ring-track)]">
                      <div className="h-full bg-destructive" style={{ width: `${(m.exp / max) * 100}%` }} />
                    </div>
                    <span className="w-16 shrink-0 text-right text-[10px] tabular-nums text-muted-foreground">
                      {fmt(m.exp)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </SectionCard>

      <SectionCard title={`Year stats · ${year}`}>
        <div className="grid grid-cols-2 gap-1.5 text-sm">
          <Row label="Months with data" value={String(active.length)} />
          <Row label="Avg income / mo" value={fmt(avgInc)} />
          <Row label="Avg expenses / mo" value={fmt(avgExp)} />
          <Row label="Avg net / mo" value={fmt(avgInc - avgExp)} />
          <Row label="Best month" value={best ? `${best.label} (${fmt(best.inc - best.exp)})` : "—"} />
          <Row label="Toughest month" value={worst ? `${worst.label} (${fmt(worst.inc - worst.exp)})` : "—"} />
        </div>
      </SectionCard>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-2.5">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-display text-sm font-bold tabular-nums">{value}</div>
    </div>
  );
}

function InvestmentsSection({
  investments,
  setInvestments,
  fmt,
}: {
  investments: Investment[];
  setInvestments: (u: Investment[] | ((p: Investment[]) => Investment[])) => void;
  fmt: (n: number) => string;
}) {
  const totalValue = investments.reduce((s, i) => s + i.shares * i.current, 0);
  const totalCost = investments.reduce((s, i) => s + i.shares * i.avgPrice, 0);
  const gain = totalValue - totalCost;
  const gainPct = totalCost > 0 ? gain / totalCost : 0;

  return (
    <>
      <section className="grid grid-cols-3 gap-1.5">
        <BigStat icon={<LineChart className="h-4 w-4" />} label="Portfolio" value={fmt(totalValue)} tone="primary" />
        <BigStat icon={<TrendingUp className="h-4 w-4" />} label="Cost basis" value={fmt(totalCost)} tone="primary" />
        <BigStat
          icon={gain >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          label="Gain"
          value={`${gain >= 0 ? "+" : ""}${fmt(gain)} (${Math.round(gainPct * 100)}%)`}
          tone={gain >= 0 ? "success" : "warn"}
        />
      </section>

      <SectionCard
        title="Holdings"
        right={
          <button
            onClick={() =>
              setInvestments((l) => [
                ...l,
                { id: uid(), symbol: "TICKER", name: "New position", shares: 0, avgPrice: 0, current: 0 },
              ])
            }
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        }
      >
        {investments.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Track stocks, ETFs, crypto, gold. Update prices manually.
          </p>
        ) : (
          <ul className="space-y-2">
            {investments.map((i) => {
              const value = i.shares * i.current;
              const cost = i.shares * i.avgPrice;
              const g = value - cost;
              return (
                <li key={i.id} className="rounded-xl border border-border bg-background p-2">
                  <div className="flex items-center gap-1.5">
                    <input
                      value={i.symbol}
                      onChange={(e) =>
                        setInvestments((l) =>
                          l.map((x) =>
                            x.id === i.id ? { ...x, symbol: e.target.value.toUpperCase() } : x,
                          ),
                        )
                      }
                      className="w-20 rounded-md border border-input bg-background px-2 py-1 text-sm font-bold"
                    />
                    <input
                      value={i.name}
                      onChange={(e) =>
                        setInvestments((l) =>
                          l.map((x) => (x.id === i.id ? { ...x, name: e.target.value } : x)),
                        )
                      }
                      className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
                    />
                    <button
                      onClick={() =>
                        confirm(`Delete ${i.symbol}?`) &&
                        setInvestments((l) => l.filter((x) => x.id !== i.id))
                      }
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5 text-xs">
                    {(["shares", "avgPrice", "current"] as const).map((k) => (
                      <label key={k} className="flex flex-col gap-1">
                        <span className="text-muted-foreground">
                          {k === "avgPrice" ? "Avg cost" : k === "current" ? "Current" : "Shares"}
                        </span>
                        <input
                          type="number"
                          value={i[k] || ""}
                          onChange={(e) =>
                            setInvestments((l) =>
                              l.map((x) =>
                                x.id === i.id ? { ...x, [k]: Number(e.target.value) || 0 } : x,
                              ),
                            )
                          }
                          className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between text-xs">
                    <span className="text-muted-foreground">Value: {fmt(value)}</span>
                    <span className={g >= 0 ? "text-success font-semibold" : "text-destructive font-semibold"}>
                      {g >= 0 ? "+" : ""}
                      {fmt(g)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>
    </>
  );
}
