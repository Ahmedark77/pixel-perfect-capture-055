import { MetricCard } from "@/components/MetricCard";
import { ModuleTabs } from "@/components/ModuleTabs";
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { useMemo, useState } from "react";
import { useStore, todayKey, uid, removeItem } from "@/lib/store";
import {
  PillToggle,
  ResetButton,
  SectionCard,
} from "@/routes/_authenticated/muslim";
import { StreakStats, StatTile, GoalBar, Sparkline } from "@/components/Stats";
import { historyStats, historySeries, historySum } from "@/lib/stats";
import { NumberInput } from "@/components/NumberInput";
import { Plus, Trash2, Dumbbell, Mountain, Droplets, Utensils } from "lucide-react";


export type GymExercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  kg: number;
};
export type GymDay = {
  workout1?: boolean;
  workout2?: boolean;
  split?: string;
  notes?: string;
};
export type NutritionDay = {
  water?: number;
  protein?: number;
  calories?: number;
  sleep?: number;
  meals?: { id: string; name: string; protein?: number; kcal?: number; slot?: string }[];
  supplements?: Record<string, boolean>;
};

export type MealPreset = {
  id: string;
  name: string;
  slot: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  protein: number;
  kcal: number;
  note?: string;
};

const DEFAULT_MEALS: MealPreset[] = [
  { id: "m1", slot: "Breakfast", name: "Greek Yogurt + Oats + Berries + Honey", protein: 35, kcal: 480, note: "Slow-release energy" },
  { id: "m2", slot: "Breakfast", name: "3-Egg Omelette + Turkey + Avocado Toast", protein: 40, kcal: 560, note: "High protein start" },
  { id: "m3", slot: "Breakfast", name: "Protein Overnight Oats + Peanut Butter", protein: 45, kcal: 520 },
  { id: "m4", slot: "Breakfast", name: "Cottage Cheese + Banana + Almonds", protein: 30, kcal: 420 },
  { id: "m5", slot: "Lunch", name: "Grilled Chicken + Basmati Rice + Broccoli", protein: 55, kcal: 680, note: "Post-workout staple" },
  { id: "m6", slot: "Lunch", name: "Beef & Lentil Bowl + Quinoa", protein: 50, kcal: 720 },
  { id: "m7", slot: "Lunch", name: "Tuna Wholegrain Wrap + Salad", protein: 45, kcal: 560 },
  { id: "m8", slot: "Lunch", name: "Chickpea Curry + Brown Rice", protein: 30, kcal: 640 },
  { id: "m9", slot: "Dinner", name: "Baked Salmon + Sweet Potato + Asparagus", protein: 48, kcal: 620, note: "Omega-3" },
  { id: "m10", slot: "Dinner", name: "Lean Beef Steak + Roasted Veg", protein: 55, kcal: 700 },
  { id: "m11", slot: "Dinner", name: "Grilled Chicken Thighs + Couscous + Zucchini", protein: 50, kcal: 650 },
  { id: "m12", slot: "Dinner", name: "Turkey Meatballs + Whole-wheat Pasta", protein: 45, kcal: 680 },
  { id: "s1", slot: "Snack", name: "Whey Protein Shake + Banana", protein: 30, kcal: 260 },
  { id: "s2", slot: "Snack", name: "Handful of Almonds + Dates", protein: 8, kcal: 220 },
  { id: "s3", slot: "Snack", name: "Greek Yogurt + Honey", protein: 20, kcal: 200 },
  { id: "s4", slot: "Snack", name: "Boiled Eggs + Apple", protein: 18, kcal: 240 },
  { id: "s5", slot: "Snack", name: "Cottage Cheese + Berries", protein: 22, kcal: 200 },
];

const DEFAULT_SUPPS = [
  "Whey Protein",
  "Creatine (5g)",
  "Omega-3 (Fish Oil)",
  "Vitamin D3",
  "Multivitamin",
  "Magnesium (evening)",
  "Zinc",
];

const DEFAULT_LIBRARY = [
  "Bench Press",
  "Overhead Press",
  "Incline DB Press",
  "Tricep Pushdown",
  "Lateral Raise",
  "Deadlift",
  "Pull-up",
  "Barbell Row",
  "Face Pull",
  "Bicep Curl",
  "Squat",
  "Romanian Deadlift",
  "Leg Press",
  "Leg Curl",
  "Calf Raise",
];

const DAY_SPLITS = ["Rest", "Push", "Pull", "Legs", "Upper", "Lower", "Full Body", "Cardio"];
const DEFAULT_WEEK = ["Rest", "Push", "Pull", "Legs", "Push", "Pull", "Rest"];

const SPLIT_TONE: Record<string, string> = {
  Push: "bg-blue-500/20 text-blue-500 dark:text-blue-300",
  Pull: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300",
  Legs: "bg-amber-500/20 text-amber-600 dark:text-amber-300",
  Upper: "bg-purple-500/20 text-purple-600 dark:text-purple-300",
  Lower: "bg-pink-500/20 text-pink-600 dark:text-pink-300",
  "Full Body": "bg-red-500/20 text-red-600 dark:text-red-300",
  Cardio: "bg-orange-500/20 text-orange-600 dark:text-orange-300",
  Rest: "bg-muted text-muted-foreground",
};

export const Route = createFileRoute("/_authenticated/physical")({
  ssr: false,
  head: () => pageHead("Physical", "Track workouts, nutrition, hydration, and physical goals in The Architect."),
  component: PhysicalPage,
});

function PhysicalPage() {
  const today = todayKey();
  const [tab, setTab] = useState<"Gym" | "Nutrition">("Gym");
  const [gym] = useStore<GymDay>(`gym:${today}`, {});
  const [nutrition] = useStore<NutritionDay>(`nutrition:${today}`, {});

  return (
    <div className="px-5 py-6 space-y-5">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Physical</h1>
          <p className="text-sm text-muted-foreground">
            Train the body. Fuel it right.
          </p>
        </div>
        <ResetButton
          onClick={() => {
            if (confirm("Reset today's Physical (gym + nutrition)?")) {
              removeItem(`gym:${today}`);
              removeItem(`nutrition:${today}`);
            }
          }}
        />
      </header>

      <div className="hidden md:block"><ModuleTabs tabs={[{ id: "Gym", label: "Gym", icon: Dumbbell }, { id: "Nutrition", label: "Nutrition", icon: Utensils }]} active={tab} onChange={setTab} ariaLabel="Physical sections" /></div>
      <div className="grid grid-cols-2 gap-2 md:hidden">
        <PillToggle
          active={tab === "Gym"}
          onClick={() => setTab("Gym")}
          label="🏋️ Gym"
        />
        <PillToggle
          active={tab === "Nutrition"}
          onClick={() => setTab("Nutrition")}
          label="🍎 Nutrition"
        />
      </div>

      <div className="hidden grid-cols-3 gap-4 md:grid">
        <MetricCard label="Workouts today" value={`${Number(!!gym.workout1) + Number(!!gym.workout2)}/2`} featured icon={<Dumbbell className="size-5" />} context="Gym and outdoor movement" detail="Your two workout completion flags for today. Duration labels are your planned workout format, not measured elapsed time." action={() => setTab("Gym")} actionLabel="Open training" />
        <MetricCard label="Hydration" value={`${((nutrition.water || 0) / 1000).toFixed(1)} L`} icon={<Droplets className="size-5" />} context="Today's recorded water" detail="Total milliliters logged today, converted to liters. Your editable hydration target remains in Nutrition." action={() => setTab("Nutrition")} actionLabel="Log water" />
        <MetricCard label="Protein today" value={`${nutrition.protein || 0} g`} icon={<Utensils className="size-5" />} context="Fuel for your training" detail="Grams saved in today's nutrition record, including meals you've logged. This is a tracker, not a medical recommendation." action={() => setTab("Nutrition")} actionLabel="Open nutrition" />
      </div>
      {tab === "Gym" ? <GymSection /> : <NutritionSection />}
    </div>
  );
}

function GymSection() {
  const today = todayKey();
  const [day, setDay] = useStore<GymDay>(`gym:${today}`, {});
  const [week, setWeek] = useStore<string[]>("gym:week", DEFAULT_WEEK);
  const [library, setLibrary] = useStore<string[]>("gym:library", DEFAULT_LIBRARY);
  const [exercises, setExercises] = useStore<GymExercise[]>("gym:exercises", []);
  const [newLib, setNewLib] = useState("");

  const dow = new Date().getDay();
  const todaySplit = day.split || week[dow];

  return (
    <>
      <section className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-transparent p-4">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          Today's split
        </div>
        <div className="mt-1 font-display text-3xl font-bold text-primary">
          {todaySplit}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setDay((d) => ({ ...d, workout1: !d.workout1 }))}
          className={`rounded-2xl border p-4 text-left transition-colors ${
            day.workout1 ? "border-primary bg-primary/10" : "border-border bg-card"
          }`}
        >
          <Dumbbell className="h-5 w-5 text-primary" />
          <div className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">
            Workout 1
          </div>
          <div className="mt-1 font-display text-base font-semibold">Gym · 45 min</div>
          <div className="mt-2 text-xs">
            {day.workout1 ? "✓ Completed" : "Tap to complete"}
          </div>
        </button>
        <button
          onClick={() => setDay((d) => ({ ...d, workout2: !d.workout2 }))}
          className={`rounded-2xl border p-4 text-left transition-colors ${
            day.workout2 ? "border-primary bg-primary/10" : "border-border bg-card"
          }`}
        >
          <Mountain className="h-5 w-5 text-primary" />
          <div className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">
            Workout 2
          </div>
          <div className="mt-1 font-display text-base font-semibold">Outdoors · 45 min</div>
          <div className="mt-2 text-xs">
            {day.workout2 ? "✓ Completed" : "Tap to complete"}
          </div>
        </button>
      </section>

      <GymStats />



      <SectionCard title="Weekly split">
        <div className="grid grid-cols-7 gap-1.5">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => {
            const split = week[i];
            const tone = SPLIT_TONE[split] || "bg-muted text-muted-foreground";
            const isToday = i === dow;
            return (
              <div
                key={d}
                className={`flex flex-col items-center rounded-xl border p-1.5 ${
                  isToday ? "border-primary ring-2 ring-primary/40" : "border-border"
                } bg-card`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {d}
                </div>
                <div className={`mt-1.5 flex h-10 w-full items-center justify-center rounded-lg text-[11px] font-bold uppercase ${tone}`}>
                  {split.slice(0, 4)}
                </div>
                <select
                  value={split}
                  onChange={(e) => {
                    const next = [...week];
                    next[i] = e.target.value;
                    setWeek(next);
                  }}
                  aria-label={`${d} split`}
                  className="mt-1 w-full rounded-md border border-input bg-background px-0.5 py-1 text-[9px] font-medium"
                >
                  {DAY_SPLITS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(SPLIT_TONE).map(([k, v]) => (
            <span key={k} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${v}`}>
              {k}
            </span>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Today's exercises"
        right={
          <button
            onClick={() =>
              setExercises((e) => [
                ...e,
                { id: uid(), name: library[0] || "Exercise", sets: 3, reps: "10", kg: 0 },
              ])
            }
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-accent"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        }
      >
        {exercises.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No exercises yet. Tap "Add" to build today's session.
          </p>
        ) : (
          <ul className="space-y-2">
            {exercises.map((ex) => (
              <li key={ex.id} className="rounded-xl border border-border bg-background p-3">
                <div className="flex items-center gap-2">
                  <select
                    value={ex.name}
                    onChange={(e) =>
                      setExercises((list) =>
                        list.map((x) => (x.id === ex.id ? { ...x, name: e.target.value } : x)),
                      )
                    }
                    className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
                  >
                    {[ex.name, ...library.filter((l) => l !== ex.name)].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      confirm("Delete?") &&
                      setExercises((list) => list.filter((x) => x.id !== ex.id))
                    }
                    className="rounded-md border border-border p-1.5 text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                  {(["sets", "reps", "kg"] as const).map((k) => (
                    <label key={k} className="flex flex-col gap-1">
                      <span className="text-muted-foreground uppercase">{k}</span>
                      <input
                        type={k === "reps" ? "text" : "number"}
                        value={ex[k] as string | number}
                        onChange={(e) => {
                          const v =
                            k === "reps" ? e.target.value : Number(e.target.value) || 0;
                          setExercises((list) =>
                            list.map((x) => (x.id === ex.id ? { ...x, [k]: v } : x)),
                          );
                        }}
                        className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                      />
                    </label>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="Exercise library">
        <div className="flex flex-wrap gap-2">
          {library.map((n) => (
            <span
              key={n}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs"
            >
              {n}
              <button
                onClick={() =>
                  confirm(`Remove "${n}"?`) &&
                  setLibrary((l) => l.filter((x) => x !== n))
                }
                className="text-muted-foreground hover:text-destructive"
              >
                ✕
              </button>
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            placeholder="Add exercise…"
            value={newLib}
            onChange={(e) => setNewLib(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newLib.trim()) {
                setLibrary((l) => [...l, newLib.trim()]);
                setNewLib("");
              }
            }}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={() => {
              if (newLib.trim()) {
                setLibrary((l) => [...l, newLib.trim()]);
                setNewLib("");
              }
            }}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Add
          </button>
        </div>
      </SectionCard>
    </>
  );
}

function NutritionSection() {
  const today = todayKey();
  const [day, setDay] = useStore<NutritionDay>(`nutrition:${today}`, {});
  const [meals, setMeals] = useStore<MealPreset[]>("nutrition:meals", DEFAULT_MEALS);
  const [supps, setSupps] = useStore<string[]>("nutrition:supps", DEFAULT_SUPPS);
  const [slot, setSlot] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Breakfast");
  const [newMeal, setNewMeal] = useState("");
  const [newSupp, setNewSupp] = useState("");

  const [waterGoal, setWaterGoal] = useStore<number>("nut:goalWater", 4000);
  const [proteinGoal, setProteinGoal] = useStore<number>("nut:goalProtein", 180);
  const [kcalGoal, setKcalGoal] = useStore<number>("nut:goalKcal", 2600);


  const logMeal = (m: MealPreset) =>
    setDay((d) => ({
      ...d,
      meals: [
        ...(d.meals || []),
        { id: uid(), name: m.name, protein: m.protein, kcal: m.kcal, slot: m.slot },
      ],
      protein: (d.protein || 0) + m.protein,
      calories: (d.calories || 0) + m.kcal,
    }));

  const removeLogged = (id: string) =>
    setDay((d) => {
      const meal = (d.meals || []).find((m) => m.id === id);
      return {
        ...d,
        meals: (d.meals || []).filter((m) => m.id !== id),
        protein: Math.max(0, (d.protein || 0) - (meal?.protein || 0)),
        calories: Math.max(0, (d.calories || 0) - (meal?.kcal || 0)),
      };
    });

  const filtered = meals.filter((m) => m.slot === slot);

  return (
    <>
      <section className="grid grid-cols-3 gap-2">
        <StatCard label="Water" value={`${((day.water || 0) / 1000).toFixed(1)}L`} goal={`${waterGoal / 1000}L`} pct={(day.water || 0) / waterGoal} />
        <StatCard label="Protein" value={`${day.protein || 0}g`} goal={`${proteinGoal}g`} pct={(day.protein || 0) / proteinGoal} />
        <StatCard label="Calories" value={`${day.calories || 0}`} goal={`${kcalGoal}`} pct={(day.calories || 0) / kcalGoal} />
      </section>

      <NutritionStats
        proteinGoal={proteinGoal}
        waterGoal={waterGoal}
        kcalGoal={kcalGoal}
      />

      <SectionCard title="Daily goals">
        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
            Water (ml)
            <NumberInput value={waterGoal} onChange={setWaterGoal} ariaLabel="Water goal" />
          </label>
          <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
            Protein (g)
            <NumberInput value={proteinGoal} onChange={setProteinGoal} ariaLabel="Protein goal" />
          </label>
          <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
            Calories
            <NumberInput value={kcalGoal} onChange={setKcalGoal} ariaLabel="Calorie goal" />
          </label>
        </div>
      </SectionCard>



      <SectionCard
        title="Water"
        onReset={() => setDay((d) => ({ ...d, water: 0 }))}
      >
        <div className="flex flex-wrap gap-2">
          {[250, 500, 750, -250].map((v) => (
            <button
              key={v}
              onClick={() =>
                setDay((d) => ({ ...d, water: Math.max(0, (d.water || 0) + v) }))
              }
              className={`rounded-md border px-3 py-1.5 text-sm ${
                v > 0
                  ? "border-primary/40 bg-primary/5 hover:bg-primary/10"
                  : "border-border bg-background"
              }`}
            >
              {v > 0 ? `+${v}ml` : `${v}ml`}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Meal suggestions">
        <div className="grid grid-cols-4 gap-1.5">
          {(["Breakfast", "Lunch", "Dinner", "Snack"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSlot(s)}
              className={`rounded-lg border px-1 py-2 text-[11px] font-semibold ${
                slot === s
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <ul className="mt-3 space-y-2">
          {filtered.map((m) => (
            <li key={m.id} className="rounded-xl border border-border bg-background p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="font-medium">{m.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {m.protein}g protein · {m.kcal} kcal
                    {m.note ? ` · ${m.note}` : ""}
                  </div>
                </div>
                <button
                  onClick={() => logMeal(m)}
                  className="rounded-md bg-primary px-3 py-1 text-xs text-primary-foreground"
                >
                  + Log
                </button>
                <button
                  onClick={() =>
                    confirm("Remove suggestion?") &&
                    setMeals((l) => l.filter((x) => x.id !== m.id))
                  }
                  className="rounded-md border border-border p-1.5 text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <input
            placeholder={`Add custom ${slot.toLowerCase()}…`}
            value={newMeal}
            onChange={(e) => setNewMeal(e.target.value)}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={() => {
              if (!newMeal.trim()) return;
              setMeals((l) => [
                ...l,
                { id: uid(), name: newMeal.trim(), slot, protein: 30, kcal: 400 },
              ]);
              setNewMeal("");
            }}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Add
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="Today's meal log"
        onReset={() => setDay((d) => ({ ...d, meals: [], protein: 0, calories: 0 }))}
      >
        {!day.meals?.length ? (
          <p className="text-sm text-muted-foreground">No meals logged today.</p>
        ) : (
          <ul className="space-y-1">
            {day.meals.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <span>
                  <span className="text-[10px] font-semibold uppercase text-primary">
                    {m.slot || ""}
                  </span>{" "}
                  {m.name}{" "}
                  <span className="text-muted-foreground">
                    · {m.protein}g · {m.kcal} kcal
                  </span>
                </span>
                <button
                  onClick={() => removeLogged(m.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="Supplements">
        <div className="grid grid-cols-2 gap-2">
          {supps.map((s) => (
            <button
              key={s}
              onClick={() =>
                setDay((d) => ({
                  ...d,
                  supplements: { ...(d.supplements || {}), [s]: !d.supplements?.[s] },
                }))
              }
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm ${
                day.supplements?.[s]
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background"
              }`}
            >
              <span>{s}</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  confirm(`Remove ${s}?`) && setSupps((l) => l.filter((x) => x !== s));
                }}
                className="text-muted-foreground hover:text-destructive"
              >
                ✕
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            placeholder="Add supplement…"
            value={newSupp}
            onChange={(e) => setNewSupp(e.target.value)}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={() => {
              if (newSupp.trim()) {
                setSupps((l) => [...l, newSupp.trim()]);
                setNewSupp("");
              }
            }}
            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Add
          </button>
        </div>
      </SectionCard>

      <SectionCard title="Sleep">
        <div className="flex items-center gap-3">
          <span className="font-display text-2xl font-bold">
            {(day.sleep || 0).toFixed(1)} h
          </span>
          <button
            onClick={() =>
              setDay((d) => ({ ...d, sleep: Math.max(0, (d.sleep || 0) - 0.5) }))
            }
            className="rounded-md border border-border bg-background px-3 py-1.5 text-sm"
          >
            −0.5
          </button>
          <button
            onClick={() => setDay((d) => ({ ...d, sleep: (d.sleep || 0) + 0.5 }))}
            className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
          >
            +0.5
          </button>
        </div>
      </SectionCard>
    </>
  );
}

function StatCard({
  label,
  value,
  goal,
  pct,
}: {
  label: string;
  value: string;
  goal: string;
  pct: number;
}) {
  const p = Math.round(Math.max(0, Math.min(1, pct)) * 100);
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 font-display text-xl font-bold">{value}</div>
      <div className="text-[10px] text-muted-foreground">/ {goal}</div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
        <div className="h-full bg-primary transition-all" style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}

/** Gym streaks, weekly volume and goal tracking. */
function GymStats() {
  const [goalPerWeek, setGoalPerWeek] = useStore<number>("gym:goalPerWeek", 5);

  const { hist, week, series, sessions30 } = useMemo(() => {
    const h = historyStats<GymDay>("gym:", (d) => !!(d?.workout1 || d?.workout2), 30);
    const s = historySeries<GymDay>(
      "gym:",
      (d) => (d?.workout1 ? 1 : 0) + (d?.workout2 ? 1 : 0),
      14,
    );
    const w = s.slice(-7).reduce((a, b) => a + b, 0);
    const total = historySum<GymDay>(
      "gym:",
      (d) => (d?.workout1 ? 1 : 0) + (d?.workout2 ? 1 : 0),
      30,
    );
    return { hist: h, week: w, series: s, sessions30: total };
  }, []);

  return (
    <SectionCard title="Gym stats · last 30 days">
      <StreakStats hist={hist} />
      <div className="mt-3 space-y-2">
        <GoalBar
          label="Sessions this week"
          detail={`${week}/${goalPerWeek || 1}`}
          pct={week / Math.max(1, goalPerWeek)}
        />
        <div className="grid grid-cols-2 gap-2">
          <StatTile label="Sessions (30d)" value={String(sessions30)} tone="primary" />
          <label className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Weekly goal
            </span>
            <NumberInput
              value={goalPerWeek}
              onChange={setGoalPerWeek}
              className="w-14 text-right"
              ariaLabel="Weekly workout goal"
            />
          </label>
        </div>
        <div>
          <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">
            Sessions · last 14 days
          </p>
          <Sparkline values={series} goal={1} />
        </div>
      </div>
    </SectionCard>
  );
}

/** Nutrition streaks against protein / water / calorie goals. */
function NutritionStats({
  proteinGoal,
  waterGoal,
  kcalGoal,
}: {
  proteinGoal: number;
  waterGoal: number;
  kcalGoal: number;
}) {
  const stats = useMemo(() => {
    const hist = historyStats<NutritionDay>(
      "nutrition:",
      (d) => (d?.protein || 0) >= proteinGoal * 0.8 && (d?.water || 0) >= waterGoal * 0.8,
      30,
    );
    const proteinSeries = historySeries<NutritionDay>(
      "nutrition:",
      (d) => d?.protein || 0,
      14,
    );
    const waterSeries = historySeries<NutritionDay>("nutrition:", (d) => d?.water || 0, 14);
    const kcal30 = historySum<NutritionDay>("nutrition:", (d) => d?.calories || 0, 30);
    const days = proteinSeries.length || 1;
    return {
      hist,
      proteinSeries,
      avgProtein: Math.round(proteinSeries.reduce((a, b) => a + b, 0) / days),
      avgWater: waterSeries.reduce((a, b) => a + b, 0) / days,
      avgKcal: Math.round(kcal30 / 30),
    };
  }, [proteinGoal, waterGoal]);

  return (
    <SectionCard title="Nutrition stats · last 30 days">
      <StreakStats hist={stats.hist} />
      <div className="mt-3 grid grid-cols-3 gap-2">
        <StatTile
          label="Avg protein"
          value={`${stats.avgProtein}g`}
          sub={`goal ${proteinGoal}g`}
          tone={stats.avgProtein >= proteinGoal ? "good" : "default"}
        />
        <StatTile
          label="Avg water"
          value={`${(stats.avgWater / 1000).toFixed(1)}L`}
          sub={`goal ${(waterGoal / 1000).toFixed(1)}L`}
          tone={stats.avgWater >= waterGoal ? "good" : "default"}
        />
        <StatTile label="Avg kcal" value={String(stats.avgKcal)} sub={`goal ${kcalGoal}`} />
      </div>
      <div className="mt-3">
        <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">
          Protein · last 14 days
        </p>
        <Sparkline values={stats.proteinSeries} goal={proteinGoal} />
      </div>
    </SectionCard>
  );
}
