import { MetricCard } from "@/components/MetricCard";
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { useMemo, useState } from "react";
import { useStore, todayKey, removeItem, uid } from "@/lib/store";
import { SectionCard } from "@/components/SectionCard";
import { ResetButton } from "@/routes/_authenticated/muslim";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";
import {
  MapPin,
  Plus,
  Trash2,
  Clock,
  CalendarDays,
  Sun,
  CalendarRange,
  CalendarCheck,
  Star,
  Sunrise,
  Sunset,
  Moon,
} from "lucide-react";

type Slots = Record<string, string>;
type DayType = "Office" | "WFH" | "Weekend";
type Overrides = Record<string, DayType>;

export type ScheduleEvent = {
  id: string;
  date: string; // ISO yyyy-mm-dd
  start: string; // HH:MM
  end?: string;
  title: string;
  place?: string;
  kind: EventKind;
};

export type SpecialDay = {
  id: string;
  date: string; // ISO yyyy-mm-dd
  label: string;
  kind: SpecialKind;
  /** repeats on the same day every year */
  yearly?: boolean;
};

const SPECIAL_KINDS = ["Birthday", "Eid / Religious", "Anniversary", "Trip", "Deadline", "Other"] as const;
type SpecialKind = (typeof SPECIAL_KINDS)[number];

const EVENT_KINDS = ["Appointment", "Visit", "Work", "Personal", "Travel"] as const;
type EventKind = (typeof EVENT_KINDS)[number];

const HALF_HOURS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  const m = i % 2 === 0 ? "00" : "30";
  return `${h}:${m}`;
});

const BLOCKS: { name: string; icon: typeof Sun; from: number; to: number; hint: string }[] = [
  { name: "Dawn", icon: Sunrise, from: 4, to: 8, hint: "Fajr, Qur'an, movement" },
  { name: "Morning", icon: Sun, from: 8, to: 12, hint: "Deep work block 1" },
  { name: "Afternoon", icon: Sun, from: 12, to: 17, hint: "Meetings, execution" },
  { name: "Evening", icon: Sunset, from: 17, to: 21, hint: "Family, training, study" },
  { name: "Night", icon: Moon, from: 21, to: 24, hint: "Review, wind-down, sleep" },
  { name: "Late night", icon: Moon, from: 0, to: 4, hint: "Qiyam or rest" },
];

function defaultDayType(d: Date): DayType {
  const w = d.getDay();
  if (w === 2 || w === 3 || w === 4) return "Office";
  if (w === 5 || w === 6) return "WFH";
  return "Weekend";
}

function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Special days landing on an ISO date (respecting yearly repeats). */
function specialsOn(list: SpecialDay[], iso: string): SpecialDay[] {
  const md = iso.slice(5);
  return list.filter((s) => (s.yearly ? s.date.slice(5) === md : s.date === iso));
}

function daysUntilISO(iso: string, yearly?: boolean): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = iso.split("-").map(Number);
  let target = new Date(yearly ? today.getFullYear() : y, m - 1, d);
  if (yearly && target < today) target = new Date(today.getFullYear() + 1, m - 1, d);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

const SPECIAL_EMOJI: Record<SpecialKind, string> = {
  Birthday: "🎂",
  "Eid / Religious": "🌙",
  Anniversary: "💍",
  Trip: "✈️",
  Deadline: "⏳",
  Other: "⭐",
};

/** Three shades of blue: Office = deepest, WFH = mid, Weekend = lightest. */
const TYPE_STYLES: Record<DayType, string> = {
  Office: "border-primary bg-primary text-primary-foreground",
  WFH: "border-primary/60 bg-primary/55 text-primary-foreground",
  Weekend: "border-primary/30 bg-primary/15 text-foreground",
};
const TYPE_DOT: Record<DayType, string> = {
  Office: "bg-primary",
  WFH: "bg-primary/55",
  Weekend: "bg-primary/20",
};
const NEXT_TYPE: Record<DayType, DayType> = {
  Office: "WFH",
  WFH: "Weekend",
  Weekend: "Office",
};

function snapSlot(t: string) {
  const [h, m] = t.split(":");
  return `${h}:${Number(m) < 30 ? "00" : "30"}`;
}

const SCHEDULE_TABS: readonly ModuleTab<"24h" | "Week" | "Calendar" | "Special">[] = [
  { id: "24h", label: "Today", icon: Clock },
  { id: "Week", label: "Week", icon: CalendarRange },
  { id: "Calendar", label: "Month", icon: CalendarDays },
  { id: "Special", label: "Special", icon: Star },
];

export const Route = createFileRoute("/_authenticated/schedule")({
  ssr: false,
  head: () => pageHead("Schedule", "Plan your week, appointments, special days, and daily routine in The Architect."),
  component: SchedulePage,
});

function SchedulePage() {
  const today = todayKey();
  const [tab, setTab] = useState<"24h" | "Week" | "Calendar" | "Special">("24h");
  const [overrides, setOverrides] = useStore<Overrides>("schedule:overrides", {});
  const [events, setEvents] = useStore<ScheduleEvent[]>("schedule:events", []);
  const [specials, setSpecials] = useStore<SpecialDay[]>("schedule:special", []);

  const todayType = overrides[today] || defaultDayType(new Date());

  return (
    <div className="px-5 py-6 space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Schedule</h1>
          <p className="text-sm text-muted-foreground">
            Today ·{" "}
            <span className="font-semibold text-foreground">
              {new Date().toLocaleDateString(undefined, { weekday: "long" })} · {todayType}
            </span>
          </p>
        </div>
        <ResetButton onClick={() => removeItem(`schedule:${today}`)} />
      </header>

      <ModuleTabs tabs={SCHEDULE_TABS} active={tab} onChange={setTab} ariaLabel="Schedule sections" />

      <div className="hidden grid-cols-3 gap-4 md:grid">
        <MetricCard label="Today's appointments" value={String(events.filter((event) => event.date === today).length)} featured icon={<Clock className="size-5" />} context={`${todayType} · ${today}`} detail="Events whose saved date matches today. Routine slots are shown separately in your 24-hour planner." action={() => setTab("24h")} actionLabel="Plan your day" />
        <MetricCard label="Upcoming events" value={String(events.filter((event) => event.date >= today).length)} icon={<CalendarRange className="size-5" />} context="Today and future saved events" detail="All events dated today or later. This count is not limited to the next week; the weekly planner shows the selected week's events." action={() => setTab("Week")} actionLabel="Open week plan" />
        <MetricCard label="Special days today" value={String(specialsOn(specials, today).length)} icon={<Star className="size-5" />} context="Personal dates that matter" detail="Special dates landing today, including yearly repeats matched by month and day. The same records appear across your planners." action={() => setTab("Special")} actionLabel="Manage special days" />
      </div>
      <Legend />

      {tab === "24h" && (
        <TwentyFour
          dateKey={today}
          type={todayType}
          setOverrides={setOverrides}
          events={events}
          setEvents={setEvents}
          specials={specials}
        />
      )}
      {tab === "Week" && (
        <WeekView
          overrides={overrides}
          setOverrides={setOverrides}
          events={events}
          setEvents={setEvents}
          specials={specials}
        />
      )}
      {tab === "Calendar" && (
        <MonthView
          overrides={overrides}
          setOverrides={setOverrides}
          events={events}
          specials={specials}
        />
      )}
      {tab === "Special" && <SpecialDays items={specials} setItems={setSpecials} />}
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-3 py-2 text-[11px]">
      {(["Office", "WFH", "Weekend"] as const).map((t) => (
        <span key={t} className="inline-flex items-center gap-1.5">
          <span className={`h-3 w-3 rounded-sm border border-primary/30 ${TYPE_DOT[t]}`} />
          {t}
        </span>
      ))}
      <span className="ml-auto text-muted-foreground">Tap a day to change it</span>
    </div>
  );
}

function SpecialBadge({ s }: { s: SpecialDay }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
      {SPECIAL_EMOJI[s.kind] ?? "⭐"} {s.label}
    </span>
  );
}

function DayTypePicker({ value, onChange }: { value: DayType; onChange: (v: DayType) => void }) {
  return (
    <div className="flex gap-1">
      {(["Office", "WFH", "Weekend"] as const).map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
            value === t ? TYPE_STYLES[t] : "border-border bg-background text-muted-foreground"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------- Event form ------------------------------- */

function EventForm({
  date,
  onAdd,
  compact,
  defaultStart,
}: {
  date: string;
  onAdd: (e: ScheduleEvent) => void;
  compact?: boolean;
  defaultStart?: string;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [start, setStart] = useState(defaultStart ?? "09:00");
  const [end, setEnd] = useState("10:00");
  const [kind, setKind] = useState<EventKind>("Appointment");

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-md border border-dashed border-border bg-background px-2 py-1 text-xs text-muted-foreground hover:bg-accent/40"
      >
        <Plus className="h-3 w-3" /> {compact ? "Add" : "Add appointment / visit"}
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-xl border border-border bg-background p-3">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What? e.g. Dentist, client meeting"
        className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm"
      />
      <div className="flex gap-2">
        <input
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="Where?"
          className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-2 text-sm"
        />
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as EventKind)}
          className="rounded-md border border-input bg-background px-2 py-2 text-sm"
        >
          {EVENT_KINDS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="time"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="flex-1 rounded-md border border-input bg-background px-2 py-2 text-sm"
        />
        <span className="text-xs text-muted-foreground">to</span>
        <input
          type="time"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="flex-1 rounded-md border border-input bg-background px-2 py-2 text-sm"
        />
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => {
            if (!title.trim()) return;
            onAdd({ id: uid(), date, start, end, title: title.trim(), place: place.trim(), kind });
            setTitle("");
            setPlace("");
            setOpen(false);
          }}
          className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
        >
          Save
        </button>
        <button
          onClick={() => setOpen(false)}
          className="rounded-md border border-border px-3 py-1.5 text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function EventChip({ e, onDelete }: { e: ScheduleEvent; onDelete: () => void }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/10 px-2 py-1.5 text-xs">
      <Clock className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">
          {e.start}
          {e.end ? `–${e.end}` : ""} · {e.title}
        </div>
        {e.place && (
          <div className="flex items-center gap-1 truncate text-[10px] text-muted-foreground">
            <MapPin className="h-2.5 w-2.5" /> {e.place} · {e.kind}
          </div>
        )}
      </div>
      <button onClick={onDelete} className="text-destructive" aria-label="Delete event">
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

/* --------------------------------- 24 hour -------------------------------- */

function TwentyFour({
  dateKey,
  type,
  setOverrides,
  events,
  setEvents,
  specials,
}: {
  dateKey: string;
  type: DayType;
  setOverrides: (u: Overrides | ((p: Overrides) => Overrides)) => void;
  events: ScheduleEvent[];
  setEvents: (u: ScheduleEvent[] | ((p: ScheduleEvent[]) => ScheduleEvent[])) => void;
  specials: SpecialDay[];
}) {
  const [slots, setSlots] = useStore<Slots>(`schedule:${dateKey}`, {});
  const [openBlock, setOpenBlock] = useState<string | null>(() => currentBlockName());
  const now = new Date();
  const nowKey = `${String(now.getHours()).padStart(2, "0")}:${now.getMinutes() < 30 ? "00" : "30"}`;
  const todaySpecials = specialsOn(specials, dateKey);

  const dayEvents = useMemo(
    () => events.filter((e) => e.date === dateKey).sort((a, b) => a.start.localeCompare(b.start)),
    [events, dateKey],
  );
  const bySlot = useMemo(() => {
    const map: Record<string, ScheduleEvent[]> = {};
    dayEvents.forEach((e) => {
      const k = snapSlot(e.start);
      (map[k] ||= []).push(e);
    });
    return map;
  }, [dayEvents]);

  const next = dayEvents.find((e) => e.start >= nowKey);
  const plannedSlots = Object.values(slots).filter((v) => v.trim()).length;

  return (
    <>
      {todaySpecials.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 p-3">
          <Star className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">Today is special</span>
          {todaySpecials.map((s) => (
            <SpecialBadge key={s.id} s={s} />
          ))}
        </div>
      )}

      <SectionCard
        title="Today's plan"
        right={
          <DayTypePicker
            value={type}
            onChange={(v) => setOverrides((o) => ({ ...o, [dateKey]: v }))}
          />
        }
      >
        <div className="grid grid-cols-3 gap-2">
          <MiniStat label="Appointments" value={String(dayEvents.length)} />
          <MiniStat label="Slots planned" value={String(plannedSlots)} />
          <MiniStat label="Next up" value={next ? next.start : "—"} />
        </div>
        <EventForm date={dateKey} onAdd={(e) => setEvents((l) => [...l, e])} />
        {dayEvents.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No appointments today. Anything you add here shows up inside the 24h routine below.
          </p>
        ) : (
          <div className="space-y-1.5">
            {dayEvents.map((e) => (
              <EventChip
                key={e.id}
                e={e}
                onDelete={() => setEvents((l) => l.filter((x) => x.id !== e.id))}
              />
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="24h routine">
        <p className="text-xs text-muted-foreground">
          Your day in blocks. Open a block to plan its half-hour slots — appointments slide in
          automatically.
        </p>
        <div className="space-y-2">
          {BLOCKS.map((b) => {
            const slotKeys = HALF_HOURS.filter((t) => {
              const h = Number(t.slice(0, 2));
              return h >= b.from && h < b.to;
            });
            const filled = slotKeys.filter((t) => slots[t]?.trim()).length;
            const blockEvents = slotKeys.flatMap((t) => bySlot[t] ?? []);
            const isNow = currentBlockName() === b.name;
            const open = openBlock === b.name;
            const Icon = b.icon;
            return (
              <div
                key={b.name}
                className={`overflow-hidden rounded-xl border ${
                  isNow ? "border-primary" : "border-border"
                } bg-background`}
              >
                <button
                  onClick={() => setOpenBlock(open ? null : b.name)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left"
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isNow ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {b.name}
                      {isNow && (
                        <span className="rounded-full bg-primary px-1.5 py-0.5 text-[9px] uppercase text-primary-foreground">
                          now
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {String(b.from).padStart(2, "0")}:00–{String(b.to).padStart(2, "0")}:00 · {b.hint}
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                    {filled} planned{blockEvents.length ? ` · ${blockEvents.length} appt` : ""}
                  </span>
                </button>

                {open && (
                  <ul className="divide-y divide-border border-t border-border">
                    {slotKeys.map((t) => (
                      <li key={t} className="px-3 py-1.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-12 shrink-0 font-mono text-xs tabular-nums ${
                              t === nowKey ? "font-bold text-primary" : "text-muted-foreground"
                            }`}
                          >
                            {t}
                          </span>
                          <input
                            value={slots[t] || ""}
                            onChange={(e) => setSlots((s) => ({ ...s, [t]: e.target.value }))}
                            className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm focus:border-input focus:bg-card"
                            placeholder="—"
                          />
                        </div>
                        {bySlot[t]?.map((e) => (
                          <div key={e.id} className="ml-12 mt-1 pl-3">
                            <EventChip
                              e={e}
                              onDelete={() => setEvents((l) => l.filter((x) => x.id !== e.id))}
                            />
                          </div>
                        ))}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>
    </>
  );
}

function currentBlockName(): string {
  const h = new Date().getHours();
  return BLOCKS.find((b) => h >= b.from && h < b.to)?.name ?? "Morning";
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-2 text-center">
      <div className="font-display text-base font-bold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

/* ---------------------------------- Week ---------------------------------- */

function WeekView({
  overrides,
  setOverrides,
  events,
  setEvents,
  specials,
}: {
  overrides: Overrides;
  setOverrides: (u: Overrides | ((p: Overrides) => Overrides)) => void;
  events: ScheduleEvent[];
  setEvents: (u: ScheduleEvent[] | ((p: ScheduleEvent[]) => ScheduleEvent[])) => void;
  specials: SpecialDay[];
}) {
  const [weekOffset, setWeekOffset] = useState(0);
  const base = new Date();
  const monday = new Date(base);
  monday.setDate(base.getDate() - ((base.getDay() + 6) % 7) + weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => {
    const dd = new Date(monday);
    dd.setDate(monday.getDate() + i);
    return dd;
  });
  const today = todayKey();

  const counts = days.reduce(
    (acc, d) => {
      const t = overrides[isoOf(d)] || defaultDayType(d);
      acc[t]++;
      return acc;
    },
    { Office: 0, WFH: 0, Weekend: 0 } as Record<DayType, number>,
  );

  return (
    <>
      <SectionCard
        title={`Week of ${monday.toLocaleDateString(undefined, { day: "numeric", month: "short" })}`}
        right={
          <div className="flex gap-1 text-xs">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              className="rounded-md border border-border bg-background px-2 py-1"
            >
              ←
            </button>
            <button
              onClick={() => setWeekOffset(0)}
              className="rounded-md border border-border bg-background px-2 py-1"
            >
              Today
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="rounded-md border border-border bg-background px-2 py-1"
            >
              →
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-3 gap-2 text-center">
          {(["Office", "WFH", "Weekend"] as const).map((t) => (
            <div key={t} className={`rounded-xl border p-2 ${TYPE_STYLES[t]}`}>
              <div className="font-display text-xl font-bold tabular-nums">{counts[t]}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider opacity-90">{t}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="space-y-3">
        {days.map((dd) => {
          const iso = isoOf(dd);
          const type = overrides[iso] || defaultDayType(dd);
          const isToday = iso === today;
          const daySpecials = specialsOn(specials, iso);
          const dayEvents = events
            .filter((e) => e.date === iso)
            .sort((a, b) => a.start.localeCompare(b.start));
          return (
            <section
              key={iso}
              className={`overflow-hidden rounded-2xl border bg-card ${
                isToday ? "border-primary ring-1 ring-primary" : "border-border"
              }`}
            >
              <div className={`flex items-center justify-between px-3 py-2 ${TYPE_STYLES[type]}`}>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-widest opacity-90">
                    {dd.toLocaleDateString(undefined, { weekday: "long" })}
                    {isToday ? " · today" : ""}
                  </div>
                  <div className="font-display text-lg font-bold leading-tight">
                    {dd.toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                  </div>
                </div>
                <button
                  onClick={() => setOverrides((o) => ({ ...o, [iso]: NEXT_TYPE[type] }))}
                  className="rounded-full border border-current/40 bg-background/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                >
                  {type}
                </button>
              </div>
              <div className="space-y-2 p-3">
                {daySpecials.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {daySpecials.map((s) => (
                      <SpecialBadge key={s.id} s={s} />
                    ))}
                  </div>
                )}
                {dayEvents.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nothing planned.</p>
                ) : (
                  dayEvents.map((e) => (
                    <EventChip
                      key={e.id}
                      e={e}
                      onDelete={() => setEvents((l) => l.filter((x) => x.id !== e.id))}
                    />
                  ))
                )}
                <EventForm compact date={iso} onAdd={(e) => setEvents((l) => [...l, e])} />
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

/* --------------------------------- Month ---------------------------------- */

function MonthView({
  overrides,
  setOverrides,
  events,
  specials,
}: {
  overrides: Overrides;
  setOverrides: (u: Overrides | ((p: Overrides) => Overrides)) => void;
  events: ScheduleEvent[];
  specials: SpecialDay[];
}) {
  const now = new Date();
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const offset = (first.getDay() + 6) % 7;
  const cells: (Date | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let i = 1; i <= last.getDate(); i++)
    cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), i));

  const monthSpecials = cells
    .filter((c): c is Date => !!c)
    .flatMap((c) => specialsOn(specials, isoOf(c)).map((s) => ({ s, date: c })));

  return (
    <>
      <SectionCard
        title={cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        right={
          <div className="flex gap-1 text-xs">
            <button
              onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))}
              className="rounded-md border border-border bg-background px-2 py-1"
            >
              ←
            </button>
            <button
              onClick={() => setCursor(new Date(now.getFullYear(), now.getMonth(), 1))}
              className="rounded-md border border-border bg-background px-2 py-1"
            >
              Today
            </button>
            <button
              onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))}
              className="rounded-md border border-border bg-background px-2 py-1"
            >
              →
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
            <div key={d} className="font-semibold text-muted-foreground">
              {d}
            </div>
          ))}
          {cells.map((c, i) => {
            if (!c) return <div key={i} />;
            const iso = isoOf(c);
            const type = overrides[iso] || defaultDayType(c);
            const isToday = iso === todayKey();
            const has = events.some((e) => e.date === iso);
            const sp = specialsOn(specials, iso);
            return (
              <button
                key={iso}
                onClick={() => setOverrides((o) => ({ ...o, [iso]: NEXT_TYPE[type] }))}
                className={`relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-md border text-xs leading-none ${TYPE_STYLES[type]} ${
                  isToday ? "ring-2 ring-offset-1 ring-primary ring-offset-card" : ""
                }`}
              >
                <span className="font-semibold">{c.getDate()}</span>
                <span className="text-[8px] uppercase opacity-80">{type[0]}</span>
                {sp.length > 0 && (
                  <span className="absolute right-0.5 top-0.5 text-[9px] leading-none">
                    {SPECIAL_EMOJI[sp[0].kind] ?? "⭐"}
                  </span>
                )}
                {has && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-current" />}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Deep blue = Office · mid blue = WFH · light blue = Weekend. A dot means something planned,
          an emoji marks a special day. Tap any day to change it.
        </p>
      </SectionCard>

      <SectionCard title="Special days this month">
        {monthSpecials.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing special this month.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {monthSpecials
              .sort((a, b) => a.date.getDate() - b.date.getDate())
              .map(({ s, date }) => (
                <li
                  key={s.id + isoOf(date)}
                  className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2"
                >
                  <span>
                    {SPECIAL_EMOJI[s.kind] ?? "⭐"} <span className="font-medium">{s.label}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}

/* ------------------------------ Special days ------------------------------ */

function SpecialDays({
  items,
  setItems,
}: {
  items: SpecialDay[];
  setItems: (u: SpecialDay[] | ((p: SpecialDay[]) => SpecialDay[])) => void;
}) {
  const [date, setDate] = useState("");
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<SpecialKind>("Birthday");
  const [yearly, setYearly] = useState(true);

  const upcoming = [...items]
    .map((s) => ({ s, days: daysUntilISO(s.date, s.yearly) }))
    .filter((x) => x.days >= 0)
    .sort((a, b) => a.days - b.days);

  return (
    <>
      <SectionCard title="Add a special day" right={<CalendarCheck className="h-4 w-4 text-primary" />}>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Mum's birthday, Eid, trip"
            className="min-w-[140px] flex-1 rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as SpecialKind)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          >
            {SPECIAL_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-2 text-xs">
            <input type="checkbox" checked={yearly} onChange={(e) => setYearly(e.target.checked)} />
            Repeats yearly
          </label>
          <button
            onClick={() => {
              if (!date || !label.trim()) return;
              setItems((l) => [...l, { id: uid(), date, label: label.trim(), kind, yearly }]);
              setDate("");
              setLabel("");
            }}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          Special days appear automatically in your month calendar, week plan and today's view.
        </p>
      </SectionCard>

      <SectionCard title="Upcoming">
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">No special days yet.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {upcoming.map(({ s, days }) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2"
              >
                <span className="min-w-0">
                  {SPECIAL_EMOJI[s.kind] ?? "⭐"} <span className="font-medium">{s.label}</span>{" "}
                  <span className="text-muted-foreground">
                    · {s.date}
                    {s.yearly ? " · yearly" : ""}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {days === 0 ? "today" : `in ${days}d`}
                  </span>
                  <button
                    onClick={() => setItems((l) => l.filter((x) => x.id !== s.id))}
                    className="text-xs text-destructive"
                    aria-label="Delete special day"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}
