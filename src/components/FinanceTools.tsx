import { useMemo, useState } from "react";
import { useStore, uid } from "@/lib/store";
import { SectionCard } from "@/components/SectionCard";
import { cn } from "@/lib/utils";
import {
  Plus,
  Trash2,
  CalendarClock,
  CreditCard,
  ShieldCheck,
  Coins,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

export type Bill = {
  id: string;
  name: string;
  amount: number;
  /** day of month 1-31 */
  day: number;
  cadence: "Monthly" | "Yearly";
  category?: string;
  autopay?: boolean;
};

export type Debt = {
  id: string;
  name: string;
  balance: number;
  apr: number;
  minPayment: number;
};

type Fmt = (n: number) => string;

/* --------------------------------- Bills ---------------------------------- */

function daysUntil(day: number): number {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), day);
  if (d < new Date(now.getFullYear(), now.getMonth(), now.getDate()))
    d.setMonth(d.getMonth() + 1);
  return Math.round((d.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
}

export function BillsSection({ fmt, currency }: { fmt: Fmt; currency: string }) {
  const [bills, setBills] = useStore<Bill[]>("fin:bills", []);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [day, setDay] = useState("1");
  const [cadence, setCadence] = useState<Bill["cadence"]>("Monthly");

  const monthly = bills.reduce((s, b) => s + (b.cadence === "Yearly" ? b.amount / 12 : b.amount), 0);
  const yearly = monthly * 12;
  const sorted = [...bills].sort((a, b) => daysUntil(a.day) - daysUntil(b.day));
  const next7 = sorted.filter((b) => daysUntil(b.day) <= 7);

  const add = () => {
    const amt = Number(amount);
    if (!name.trim() || !amt) return;
    setBills((l) => [
      ...l,
      { id: uid(), name: name.trim(), amount: amt, day: Math.min(31, Math.max(1, Number(day) || 1)), cadence },
    ]);
    setName("");
    setAmount("");
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        <Tile label="Fixed / month" value={fmt(monthly)} />
        <Tile label="Per year" value={fmt(yearly)} />
        <Tile label="Due ≤ 7 days" value={String(next7.length)} tone={next7.length ? "warn" : "ok"} />
      </div>

      <SectionCard title="Recurring bills & subscriptions">
        <div className="flex flex-wrap gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rent, Internet, Netflix"
            className="min-w-[140px] flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <div className="flex items-center rounded-md border border-input bg-background px-2">
            <span className="text-xs text-muted-foreground">{currency}</span>
            <input
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-20 border-0 bg-transparent py-2 text-right text-sm tabular-nums focus:outline-none"
            />
          </div>
          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
            aria-label="Due day"
          >
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={cadence}
            onChange={(e) => setCadence(e.target.value as Bill["cadence"])}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
            aria-label="Cadence"
          >
            <option>Monthly</option>
            <option>Yearly</option>
          </select>
          <button
            onClick={add}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>

        {sorted.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Add every fixed charge — rent, utilities, subscriptions. They drive your true monthly
            floor.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {sorted.map((b) => {
              const dd = daysUntil(b.day);
              return (
                <li
                  key={b.id}
                  className="flex items-center gap-2 rounded-xl border border-border bg-background p-2"
                >
                  <CalendarClock
                    className={cn("h-4 w-4 shrink-0", dd <= 3 ? "text-destructive" : "text-primary")}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{b.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {b.cadence} · day {b.day} · {dd === 0 ? "due today" : `in ${dd} day${dd > 1 ? "s" : ""}`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold tabular-nums">{fmt(b.amount)}</div>
                    <button
                      onClick={() => setBills((l) => l.filter((x) => x.id !== b.id))}
                      className="text-[11px] text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="inline h-3 w-3" /> remove
                    </button>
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

/* --------------------------------- Debts ---------------------------------- */

function payoffMonths(balance: number, apr: number, payment: number): number | null {
  if (payment <= 0) return null;
  const r = apr / 100 / 12;
  let bal = balance;
  let m = 0;
  while (bal > 0 && m < 600) {
    bal = bal * (1 + r) - payment;
    m++;
  }
  return bal > 0 ? null : m;
}

export function DebtsSection({ fmt, currency }: { fmt: Fmt; currency: string }) {
  const [debts, setDebts] = useStore<Debt[]>("fin:debts", []);
  const [extra, setExtra] = useStore<number>("fin:debtExtra", 0);
  const [strategy, setStrategy] = useStore<"Avalanche" | "Snowball">("fin:debtStrategy", "Avalanche");
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [apr, setApr] = useState("");
  const [min, setMin] = useState("");

  const total = debts.reduce((s, d) => s + d.balance, 0);
  const totalMin = debts.reduce((s, d) => s + d.minPayment, 0);
  const ordered = useMemo(
    () =>
      [...debts].sort((a, b) =>
        strategy === "Avalanche" ? b.apr - a.apr : a.balance - b.balance,
      ),
    [debts, strategy],
  );
  const focus = ordered[0];
  const focusMonths = focus ? payoffMonths(focus.balance, focus.apr, focus.minPayment + extra) : null;
  const allMonths = total ? payoffMonths(total, avg(debts.map((d) => d.apr)), totalMin + extra) : null;

  const add = () => {
    const b = Number(balance);
    if (!name.trim() || !b) return;
    setDebts((l) => [
      ...l,
      { id: uid(), name: name.trim(), balance: b, apr: Number(apr) || 0, minPayment: Number(min) || 0 },
    ]);
    setName("");
    setBalance("");
    setApr("");
    setMin("");
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        <Tile label="Total debt" value={fmt(total)} tone={total ? "warn" : "ok"} />
        <Tile label="Min / month" value={fmt(totalMin)} />
        <Tile label="Debt-free in" value={allMonths ? `${allMonths} mo` : "—"} />
      </div>

      <SectionCard
        title="Payoff plan"
        right={
          <div className="flex gap-1">
            {(["Avalanche", "Snowball"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStrategy(s)}
                className={cn(
                  "rounded-md border px-2 py-1 text-[11px] font-semibold",
                  strategy === s
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        }
      >
        <p className="text-xs text-muted-foreground">
          {strategy === "Avalanche"
            ? "Highest interest first — mathematically cheapest."
            : "Smallest balance first — fastest wins for momentum."}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Extra per month</span>
          <div className="flex items-center rounded-md border border-input bg-background px-2">
            <span className="text-xs text-muted-foreground">{currency}</span>
            <input
              type="number"
              inputMode="decimal"
              value={extra || ""}
              onChange={(e) => setExtra(Number(e.target.value) || 0)}
              placeholder="0"
              className="w-20 border-0 bg-transparent py-1.5 text-right text-sm font-semibold tabular-nums focus:outline-none"
            />
          </div>
        </div>
        {focus && (
          <div className="rounded-xl border border-primary/40 bg-primary/10 p-2 text-sm">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">
              Attack first
            </div>
            <div className="font-semibold">{focus.name}</div>
            <div className="text-xs text-muted-foreground">
              {fmt(focus.balance)} at {focus.apr}% · paying {fmt(focus.minPayment + extra)}/mo clears it
              in {focusMonths ? `${focusMonths} months` : "— raise the payment, interest outpaces it"}.
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard title="Debts">
        <div className="flex flex-wrap gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Card / loan"
            className="min-w-[120px] flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            placeholder="Balance"
            className="w-24 rounded-md border border-input bg-background px-2 py-2 text-sm tabular-nums"
          />
          <input
            type="number"
            value={apr}
            onChange={(e) => setApr(e.target.value)}
            placeholder="APR %"
            className="w-20 rounded-md border border-input bg-background px-2 py-2 text-sm tabular-nums"
          />
          <input
            type="number"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder="Min pay"
            className="w-24 rounded-md border border-input bg-background px-2 py-2 text-sm tabular-nums"
          />
          <button
            onClick={add}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
        {ordered.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            No debt tracked. If you have none, keep it that way — it is the highest guaranteed return
            there is.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {ordered.map((d, i) => (
              <li
                key={d.id}
                className="flex items-center gap-2 rounded-xl border border-border bg-background p-2"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                  {i + 1}
                </span>
                <CreditCard className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{d.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {d.apr}% APR · min {fmt(d.minPayment)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold tabular-nums">{fmt(d.balance)}</div>
                  <button
                    onClick={() => setDebts((l) => l.filter((x) => x.id !== d.id))}
                    className="text-[11px] text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="inline h-3 w-3" /> remove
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

function avg(xs: number[]): number {
  return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0;
}

/* --------------------------------- Zakat ---------------------------------- */

export function ZakatSection({ fmt, currency }: { fmt: Fmt; currency: string }) {
  const [cash, setCash] = useStore<number>("fin:zakat:cash", 0);
  const [gold, setGold] = useStore<number>("fin:zakat:gold", 0);
  const [invest, setInvest] = useStore<number>("fin:zakat:invest", 0);
  const [owed, setOwed] = useStore<number>("fin:zakat:owed", 0);
  const [nisab, setNisab] = useStore<number>("fin:zakat:nisab", 0);
  const [dueDate, setDueDate] = useStore<string>("fin:zakat:date", "");

  const net = Math.max(0, cash + gold + invest - owed);
  const eligible = nisab > 0 ? net >= nisab : false;
  const zakat = eligible ? net * 0.025 : 0;

  const Row = ({ label, value, set }: { label: string; value: number; set: (n: number) => void }) => (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2">
      <span className="text-sm">{label}</span>
      <div className="flex items-center rounded-md border border-input bg-background px-2">
        <span className="text-xs text-muted-foreground">{currency}</span>
        <input
          type="number"
          inputMode="decimal"
          value={value || ""}
          placeholder="0"
          onChange={(e) => set(Number(e.target.value) || 0)}
          className="w-24 border-0 bg-transparent py-1.5 text-right text-sm font-semibold tabular-nums focus:outline-none"
        />
      </div>
    </div>
  );

  return (
    <>
      <SectionCard title="Zakat calculator">
        <Row label="Cash & bank" value={cash} set={setCash} />
        <Row label="Gold & silver value" value={gold} set={setGold} />
        <Row label="Investments & business stock" value={invest} set={setInvest} />
        <Row label="Debts you owe (deduct)" value={owed} set={setOwed} />
        <Row label="Nisab threshold" value={nisab} set={setNisab} />
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2">
          <span className="text-sm">Zakat anniversary (hawl)</span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-1.5 text-sm"
          />
        </div>
      </SectionCard>

      <SectionCard title="Result">
        <div className="grid grid-cols-2 gap-2">
          <Tile label="Zakatable wealth" value={fmt(net)} />
          <Tile
            label="Zakat due (2.5%)"
            value={fmt(zakat)}
            tone={eligible ? "warn" : "ok"}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {nisab <= 0
            ? "Set the nisab (current value of 85g gold or 595g silver) to check eligibility."
            : eligible
              ? "Your wealth is above nisab — zakat is due once a full lunar year passes on it."
              : "Below nisab — no zakat due on this wealth."}
        </p>
      </SectionCard>
    </>
  );
}

/* ------------------------------ Health score ------------------------------ */

export function HealthScore({
  income,
  expenses,
  fixed,
  liquid,
  debt,
  savingsRate,
  fmt,
}: {
  income: number;
  expenses: number;
  fixed: number;
  liquid: number;
  debt: number;
  savingsRate: number;
  fmt: Fmt;
}) {
  const runwayMonths = expenses > 0 ? liquid / expenses : 0;
  const fixedRatio = income > 0 ? fixed / income : 0;
  const debtRatio = income > 0 ? debt / (income * 12) : 0;

  const checks = [
    {
      label: "Spending less than you earn",
      ok: income > 0 && expenses < income,
      detail: income > 0 ? `${fmt(income - expenses)} net this month` : "Log income to score this",
      weight: 30,
    },
    {
      label: "Saving 20%+ of income",
      ok: savingsRate >= 0.2,
      detail: `${Math.round(savingsRate * 100)}% saved`,
      weight: 25,
    },
    {
      label: "3+ months emergency runway",
      ok: runwayMonths >= 3,
      detail: `${runwayMonths.toFixed(1)} months of cover`,
      weight: 25,
    },
    {
      label: "Fixed costs under 50% of income",
      ok: income > 0 && fixedRatio <= 0.5,
      detail: income > 0 ? `${Math.round(fixedRatio * 100)}% fixed` : "Add income & bills",
      weight: 10,
    },
    {
      label: "Debt under a third of yearly income",
      ok: debtRatio <= 0.33,
      detail: debt ? `${fmt(debt)} outstanding` : "No debt tracked",
      weight: 10,
    },
  ];
  const score = checks.reduce((s, c) => s + (c.ok ? c.weight : 0), 0);

  return (
    <SectionCard title="Financial health">
      <div className="flex items-center gap-2">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
          <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
            <circle cx="18" cy="18" r="13" fill="none" stroke="var(--ring-track)" strokeWidth="4" />
            <circle
              cx="18"
              cy="18"
              r="13"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(score / 100) * 94.2} 94.2`}
            />
          </svg>
          <span className="absolute font-display text-base font-bold tabular-nums">{score}</span>
        </div>
        <div className="min-w-0 text-sm">
          <div className="font-semibold">
            {score >= 80 ? "Strong" : score >= 55 ? "Building" : "Fragile"}
          </div>
          <p className="text-xs text-muted-foreground">
            Scored on cash flow, savings rate, runway, fixed-cost load and debt.
          </p>
        </div>
      </div>
      <ul className="mt-1 space-y-1.5">
        {checks.map((c) => (
          <li key={c.label} className="flex items-start gap-2 text-xs">
            {c.ok ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
            ) : (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
            )}
            <span className="min-w-0">
              <span className="font-medium">{c.label}</span>{" "}
              <span className="text-muted-foreground">· {c.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

/* -------------------------------- Envelope -------------------------------- */

export function RuleSplit({ income, fmt }: { income: number; fmt: Fmt }) {
  const rows = [
    { label: "Needs (50%)", value: income * 0.5, icon: ShieldCheck },
    { label: "Wants (30%)", value: income * 0.3, icon: Coins },
    { label: "Save & invest (20%)", value: income * 0.2, icon: Coins },
  ];
  return (
    <SectionCard title="50 / 30 / 20 plan">
      <p className="text-xs text-muted-foreground">
        Targets from this month's income of {fmt(income)}.
      </p>
      <div className="grid grid-cols-3 gap-2">
        {rows.map((r) => (
          <Tile key={r.label} label={r.label} value={fmt(r.value)} />
        ))}
      </div>
    </SectionCard>
  );
}

function Tile({
  label,
  value,
  tone = "plain",
}: {
  label: string;
  value: string;
  tone?: "plain" | "ok" | "warn";
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div
        className={cn(
          "font-display text-base font-bold tabular-nums",
          tone === "warn" && "text-destructive",
          tone === "ok" && "text-success",
        )}
      >
        {value}
      </div>
    </div>
  );
}
