import { getItem } from "@/lib/store";
import { keyDaysAgo } from "@/lib/stats";

export const SYSTEM_CATEGORIES = [
  "Deen",
  "Deep Work",
  "Fitness",
  "Founder",
  "Health",
  "Character",
  "Learning",
] as const;
export type SystemCategory = (typeof SYSTEM_CATEGORIES)[number];

export type Cadence = "daily" | "weekly";

export type SystemAction = {
  id: string;
  text: string;
  cadence: Cadence;
  /** for weekly actions: how many times per week */
  perWeek?: number;
  /** marks the non-negotiable minimum viable action */
  minimum?: boolean;
};

export type System = {
  id: string;
  name: string;
  identity: string;
  category: SystemCategory;
  cue: string;
  reward: string;
  actions: SystemAction[];
  archived?: boolean;
  createdAt: string;
};

/** Daily completion log: `systems:log:<date>` → { [actionId]: true } */
export type SystemLog = Record<string, boolean>;

export const LOG_PREFIX = "systems:log:";
export const SYSTEMS_KEY = "systems:list";

export function logKey(date: string) {
  return `${LOG_PREFIX}${date}`;
}

export type SystemStats = {
  /** actions completed today / actions due today */
  todayDone: number;
  todayTotal: number;
  /** consecutive days where every daily action was done */
  chain: number;
  bestChain: number;
  /** 0..1 completion of expected reps over the window */
  consistency: number;
  /** 0..1 compound score = consistency weighted by chain length */
  compound: number;
  /** weakest action inside the system */
  bottleneck: { action: SystemAction; rate: number } | null;
  /** last 14 days completion ratio series */
  series: number[];
  /** minimum viable action honoured today */
  minimumDone: boolean;
};

function dailyActions(sys: System) {
  return sys.actions.filter((a) => a.cadence === "daily");
}

export function systemStats(sys: System, window = 30): SystemStats {
  const logs: SystemLog[] = [];
  for (let i = 0; i < window; i++) {
    logs.push(getItem<SystemLog>(logKey(keyDaysAgo(i)), {}));
  }

  const daily = dailyActions(sys);
  const weekly = sys.actions.filter((a) => a.cadence === "weekly");
  const today = logs[0] || {};

  const dueToday = daily.length + weekly.length;
  const todayDone = sys.actions.filter((a) => today[a.id]).length;

  // chain: consecutive days with all daily actions done
  const dayComplete = logs.map((l) =>
    daily.length > 0 ? daily.every((a) => l[a.id]) : false,
  );
  let chain = 0;
  const start = dayComplete[0] ? 0 : 1;
  for (let i = start; i < dayComplete.length; i++) {
    if (dayComplete[i]) chain++;
    else break;
  }
  let best = 0;
  let run = 0;
  for (const d of dayComplete) {
    if (d) best = Math.max(best, ++run);
    else run = 0;
  }

  // consistency: daily reps over window + weekly reps over weeks
  let expected = 0;
  let actual = 0;
  for (const a of daily) {
    expected += window;
    actual += logs.filter((l) => l[a.id]).length;
  }
  const weeks = Math.max(1, Math.round(window / 7));
  for (const a of weekly) {
    expected += (a.perWeek || 1) * weeks;
    actual += logs.filter((l) => l[a.id]).length;
  }
  const consistency = expected ? Math.min(1, actual / expected) : 0;
  const compound = Math.min(1, consistency * (0.75 + Math.min(0.25, chain / 120)));

  let bottleneck: SystemStats["bottleneck"] = null;
  for (const a of sys.actions) {
    const hits = logs.filter((l) => l[a.id]).length;
    const exp = a.cadence === "daily" ? window : (a.perWeek || 1) * weeks;
    const rate = exp ? Math.min(1, hits / exp) : 0;
    if (!bottleneck || rate < bottleneck.rate) bottleneck = { action: a, rate };
  }

  const series: number[] = [];
  for (let i = 13; i >= 0; i--) {
    const l = logs[i] || {};
    const total = sys.actions.length;
    series.push(total ? sys.actions.filter((a) => l[a.id]).length / total : 0);
  }

  const min = sys.actions.find((a) => a.minimum);
  return {
    todayDone,
    todayTotal: dueToday,
    chain,
    bestChain: best,
    consistency,
    compound,
    bottleneck,
    series,
    minimumDone: min ? !!today[min.id] : false,
  };
}

export type SystemTemplate = {
  name: string;
  identity: string;
  category: SystemCategory;
  cue: string;
  reward: string;
  actions: { text: string; cadence: Cadence; perWeek?: number; minimum?: boolean }[];
};

export const SYSTEM_TEMPLATES: SystemTemplate[] = [
  {
    name: "Salah Anchor",
    identity: "I am someone whose day is built around the five prayers.",
    category: "Deen",
    cue: "The adhan",
    reward: "Two minutes of du'a and stillness",
    actions: [
      { text: "Pray all five on time", cadence: "daily", minimum: true },
      { text: "Read one page of Qur'an", cadence: "daily" },
      { text: "Morning & evening adhkar", cadence: "daily" },
      { text: "Attend jumu'ah early", cadence: "weekly", perWeek: 1 },
    ],
  },
  {
    name: "Deep Work Engine",
    identity: "I am a builder who produces focused, hard work daily.",
    category: "Deep Work",
    cue: "Phone in another room, timer started",
    reward: "Tick the chain and take a walk",
    actions: [
      { text: "One 90-minute deep work block", cadence: "daily", minimum: true },
      { text: "Zero social media before noon", cadence: "daily" },
      { text: "Shutdown ritual + tomorrow's top 3", cadence: "daily" },
      { text: "Weekly review of outputs", cadence: "weekly", perWeek: 1 },
    ],
  },
  {
    name: "Iron Body",
    identity: "I train because my body is an amanah.",
    category: "Fitness",
    cue: "Gym bag packed the night before",
    reward: "Protein shake and log the lift",
    actions: [
      { text: "Train (gym or outdoor)", cadence: "weekly", perWeek: 5, minimum: true },
      { text: "10k steps", cadence: "daily" },
      { text: "Hit protein target", cadence: "daily" },
      { text: "Sleep 7h+", cadence: "daily" },
    ],
  },
  {
    name: "Founder Loop",
    identity: "I ship, sell and learn every single week.",
    category: "Founder",
    cue: "Morning coffee at the desk",
    reward: "Log one win in the journal",
    actions: [
      { text: "Ship one visible improvement", cadence: "daily", minimum: true },
      { text: "Talk to one customer / lead", cadence: "weekly", perWeek: 3 },
      { text: "Write / post in public", cadence: "weekly", perWeek: 2 },
      { text: "Review numbers & pipeline", cadence: "weekly", perWeek: 1 },
    ],
  },
  {
    name: "Health Baseline",
    identity: "I keep my energy high so I can serve well.",
    category: "Health",
    cue: "Waking up",
    reward: "Clear head all day",
    actions: [
      { text: "3L water", cadence: "daily", minimum: true },
      { text: "No food after 9pm", cadence: "daily" },
      { text: "20 min sunlight or walk", cadence: "daily" },
      { text: "Screen off 45 min before bed", cadence: "daily" },
    ],
  },
  {
    name: "Character Forge",
    identity: "I refine my character before my resume.",
    category: "Character",
    cue: "After 'isha reflection",
    reward: "Write the lesson down",
    actions: [
      { text: "Guard the tongue — no backbiting", cadence: "daily", minimum: true },
      { text: "One act of quiet generosity", cadence: "daily" },
      { text: "Journal one honest reflection", cadence: "daily" },
      { text: "Ask someone for feedback", cadence: "weekly", perWeek: 1 },
    ],
  },
  {
    name: "Learning Compound",
    identity: "I get 1% sharper every day.",
    category: "Learning",
    cue: "Study timer on the desk",
    reward: "Add the note to my library",
    actions: [
      { text: "Study 60 focused minutes", cadence: "daily", minimum: true },
      { text: "Read 10 pages", cadence: "daily" },
      { text: "Build / practice something real", cadence: "weekly", perWeek: 3 },
      { text: "Teach or write what I learned", cadence: "weekly", perWeek: 1 },
    ],
  },
];
