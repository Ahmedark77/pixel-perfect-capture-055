import { MetricCard } from "@/components/MetricCard";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { getItem, removeItem, todayKey, uid, useStore } from "@/lib/store";
import { historySeries, historyStats, keyDaysAgo } from "@/lib/stats";
import { SURAHS } from "@/lib/quran";
import { cn } from "@/lib/utils";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";
import { NumberInput } from "@/components/NumberInput";
import { SectionCard } from "@/components/SectionCard";
import { GoalBar, Sparkline, StatTile, StreakStats } from "@/components/Stats";
import {
  BookOpen,
  Check,
  LayoutGrid,
  Library,
  Minus,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";

export type IslamicBook = {
  id: string;
  title: string;
  author?: string;
  category: string;
  pages: number;
  read: number;
  notes?: string;
};

const ISLAMIC_BOOK_CATEGORIES = [
  "Seerah",
  "Aqeedah",
  "Fiqh / Jurisprudence",
  "Hadith",
  "Tafsir",
  "Tazkiyah / Purification",
  "Prophet's Companions",
  "Islamic History",
  "Dawah",
  "Contemporary",
];

export type MuslimDay = {
  fajr?: boolean;
  dhuhr?: boolean;
  asr?: boolean;
  maghrib?: boolean;
  isha?: boolean;
  duha?: boolean;
  rawatib?: boolean;
  tahajjud?: boolean;
  witr?: boolean;
  morningAdhkar?: boolean;
  eveningAdhkar?: boolean;
  hadith?: boolean;
  dua?: boolean;
  quranPages?: number;
  quranRevision?: number;
  ayatMemorised?: number;
  bookPages?: number;
  qadaMadeUp?: number;
  gaze?: boolean;
  tongue?: boolean;
  halal?: boolean;
  adhkarCounts?: Record<string, number>;
  guardChecks?: Record<string, boolean>;
};

export type AdhkarItem = {
  id: string;
  name: string;
  target: number;
};

type Guard = {
  id: string;
  name: string;
  note?: string;
};

type SurahProgress = {
  read?: boolean;
  revised?: boolean;
  memorised?: boolean;
  memorisedAyahs?: number;
};

type MemorisationPlan = {
  id: string;
  surahId: number;
  fromAyah: number;
  toAyah: number;
  dailyTarget: number;
  deadline?: string;
  doneAyahs: number;
};

/** Canonical surah coverage for each Juz; boundary surahs can appear in two Juz. */
const JUZ_SURAH_RANGES = [
  [1, 2], [2, 2], [2, 3], [3, 4], [4, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9],
  [9, 11], [11, 12], [12, 14], [15, 16], [17, 18], [18, 20], [21, 22], [23, 25],
  [25, 27], [27, 29], [29, 33], [33, 36], [36, 39], [39, 41], [41, 45], [46, 51],
  [51, 57], [58, 66], [67, 77], [78, 114],
] as const;

const DEFAULT_ADHKAR: AdhkarItem[] = [
  { id: "subhanallah", name: "SubhanAllah", target: 33 },
  { id: "alhamdulillah", name: "Alhamdulillah", target: 33 },
  { id: "allahuakbar", name: "Allahu Akbar", target: 34 },
  { id: "istighfar", name: "Astaghfirullah", target: 100 },
  { id: "salawat", name: "Salawat on the Prophet ﷺ", target: 100 },
];

const DEFAULT_GUARDS: Guard[] = [
  { id: "gaze", name: "Lower the gaze", note: "Protect the eyes online and outside." },
  { id: "tongue", name: "Guard the tongue", note: "No gossip, insults, or useless speech." },
  { id: "halal", name: "Halal only", note: "Food, income, entertainment and conduct." },
];

const DAILY_VERSES: { arabic: string; en: string; ref: string }[] = [
  { arabic: "إِنَّ مَعَ ٱلْعُسْرِ يُسْرًۭا", en: "Indeed, with hardship comes ease.", ref: "Qur'an 94:6" },
  { arabic: "وَمَن يَتَّقِ ٱللَّهَ يَجْعَل لَّهُۥ مَخْرَجًۭا", en: "Whoever fears Allah, He will make a way out for him.", ref: "Qur'an 65:2" },
  { arabic: "وَٱذْكُر رَّبَّكَ إِذَا نَسِيتَ", en: "And remember your Lord when you forget.", ref: "Qur'an 18:24" },
  { arabic: "فَٱذْكُرُونِىٓ أَذْكُرْكُمْ", en: "So remember Me; I will remember you.", ref: "Qur'an 2:152" },
  { arabic: "إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ", en: "Indeed, Allah is with the patient.", ref: "Qur'an 2:153" },
  { arabic: "وَعَسَىٰٓ أَن تَكْرَهُوا۟ شَيْـًۭٔا وَهُوَ خَيْرٌۭ لَّكُمْ", en: "Perhaps you dislike a thing and it is good for you.", ref: "Qur'an 2:216" },
  { arabic: "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا", en: "Allah does not burden a soul beyond what it can bear.", ref: "Qur'an 2:286" },
  { arabic: "وَتَوَكَّلْ عَلَى ٱللَّهِ", en: "And put your trust in Allah.", ref: "Qur'an 33:3" },
  { arabic: "ٱدْعُونِىٓ أَسْتَجِبْ لَكُمْ", en: "Call upon Me; I will respond to you.", ref: "Qur'an 40:60" },
  { arabic: "وَبَشِّرِ ٱلصَّـٰبِرِينَ", en: "And give good tidings to the patient.", ref: "Qur'an 2:155" },
  { arabic: "أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ", en: "Truly, in the remembrance of Allah do hearts find rest.", ref: "Qur'an 13:28" },
  { arabic: "وَقُل رَّبِّ زِدْنِى عِلْمًۭا", en: "And say: My Lord, increase me in knowledge.", ref: "Qur'an 20:114" },
  { arabic: "إِنَّ ٱللَّهَ يُحِبُّ ٱلْمُتَوَكِّلِينَ", en: "Indeed, Allah loves those who put their trust in Him.", ref: "Qur'an 3:159" },
  { arabic: "وَمَن جَاهَدَ فَإِنَّمَا يُجَاهِدُ لِنَفْسِهِۦ", en: "Whoever strives, strives only for himself.", ref: "Qur'an 29:6" },
];

const PRAYERS = [
  ["fajr", "Fajr", "الفجر"],
  ["dhuhr", "Dhuhr", "الظهر"],
  ["asr", "Asr", "العصر"],
  ["maghrib", "Maghrib", "المغرب"],
  ["isha", "Isha", "العشاء"],
] as const;
const PRAYER_KEYS = PRAYERS.map(([key]) => key);

const EXTRA_PRAYERS = [
  ["duha", "Duha", "الضحى"],
  ["rawatib", "Rawatib", "الرواتب"],
  ["tahajjud", "Tahajjud", "التهجد"],
  ["witr", "Witr", "الوتر"],
] as const;

type MuslimTab = "Overview" | "Prayers" | "Qur'an" | "Adhkar" | "Guards" | "Library";

const MUSLIM_TABS: ModuleTab<MuslimTab>[] = [
  { id: "Overview", label: "Overview", icon: LayoutGrid },
  { id: "Prayers", label: "Prayers", icon: Moon },
  { id: "Qur'an", label: "Qur'an", icon: BookOpen },
  { id: "Adhkar", label: "Adhkar", icon: Sparkles },
  { id: "Guards", label: "Guards", icon: ShieldCheck },
  { id: "Library", label: "Library", icon: Library },
];

export const Route = createFileRoute("/_authenticated/muslim")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Muslim — The Architect" },
      {
        name: "description",
        content: "Prayer, Qur'an, adhkar, personal guards and Islamic reading in one disciplined Muslim dashboard.",
      },
      { property: "og:title", content: "Muslim — The Architect" },
      {
        property: "og:description",
        content: "Track prayers, Qur'an goals, dhikr, personal guards and Islamic books.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MuslimPage,
});

function MuslimPage() {
  const today = todayKey();
  const [tab, setTab] = useState<MuslimTab>("Overview");
  const [day, setDay] = useStore<MuslimDay>(`muslim:${today}`, {});

  const toggle = (key: keyof MuslimDay) => setDay((d) => ({ ...d, [key]: !d[key] }));
  const setCount = (key: keyof MuslimDay, value: number) =>
    setDay((d) => ({ ...d, [key]: Math.max(0, value) }));

  const resetDay = () => {
    if (confirm("Reset today's Muslim entries? History is kept.")) {
      removeItem(`muslim:${today}`);
    }
  };

  const stats = useMemo(() => {
    const prayers = historyStats<MuslimDay>("muslim:", (v) =>
      PRAYER_KEYS.every((key) => !!v?.[key]),
    );
    const quran = historyStats<MuslimDay>("muslim:", (v) => (v?.quranPages || 0) > 0);
    const book = historyStats<MuslimDay>("muslim:", (v) => (v?.bookPages || 0) > 0);
    let missedPrayers30 = 0;
    for (let i = 1; i <= 30; i++) {
      const value = getItem<MuslimDay | null>(`muslim:${keyDaysAgo(i)}`, null);
      missedPrayers30 += PRAYER_KEYS.filter((key) => !value?.[key]).length;
    }
    const prayersToday = PRAYER_KEYS.filter((key) => !!day[key]).length;
    const prayerSeries = historySeries<MuslimDay>(
      "muslim:",
      (v) => PRAYER_KEYS.filter((key) => !!v?.[key]).length,
      14,
    );
    return { prayers, quran, book, missedPrayers30, prayersToday, prayerSeries };
  }, [day]);

  const verse = DAILY_VERSES[new Date().getDate() % DAILY_VERSES.length];

  return (
    <div className="space-y-5 px-5 py-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-display text-3xl font-bold">Muslim</h1>
            <p className="font-arabic text-xl text-primary">اَلسَّلَامُ عَلَيْكُم</p>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Deen operating system: prayer, Qur'an, dhikr and self-mastery
          </p>
        </div>
        <ResetButton onClick={resetDay} />
      </header>

      <ModuleTabs
        tabs={MUSLIM_TABS}
        active={tab}
        onChange={setTab}
        ariaLabel="Muslim sections"
      />

      {tab === "Overview" && <><div className="hidden grid-cols-2 gap-4 md:grid xl:grid-cols-4">
        <MetricCard label="Prayers today" value={`${stats.prayersToday}/5`} featured icon={<span className="text-lg">☾</span>} context="Your daily foundation" detail="Checked obligatory prayers in today's record, out of five. Past days without a record are not verified prayer activity." progress={stats.prayersToday * 20} action={() => setTab("Prayers")} actionLabel="Open prayer tracker" />
        <MetricCard label="Qur'an reading" value={`${day.quranPages || 0} pages`} icon={<span className="text-lg">۞</span>} context="Today's recorded pages" detail="Pages you've logged today. Your reading goal and Juz tracker remain in the Qur'an tab." action={() => setTab("Qur'an")} actionLabel="Continue reading" />
        <MetricCard label="Daily adhkar" value={`${Number(!!day.morningAdhkar) + Number(!!day.eveningAdhkar)}/2`} icon={<span className="text-lg">✧</span>} context="Morning and evening" detail="Today's morning and evening adhkar completion flags, out of two." action={() => setTab("Adhkar")} actionLabel="Open adhkar" />
        <MetricCard label="Islamic reading" value={`${day.bookPages || 0} pages`} icon={<span className="text-lg">▤</span>} context="Today's book reading" detail="Pages logged today in your Islamic book reading record. Saved library entries are unchanged." action={() => setTab("Library")} actionLabel="Open your library" />
      </div><OverviewSection day={day} stats={stats} verse={verse} /></>}
      {tab === "Prayers" && <PrayersSection day={day} setDay={setDay} toggle={toggle} setCount={setCount} />}
      {tab === "Qur'an" && <QuranSection day={day} setCount={setCount} />}
      {tab === "Adhkar" && <AdhkarDhikrSection day={day} setDay={setDay} toggle={toggle} />}
      {tab === "Guards" && <GuardsSection day={day} setDay={setDay} />}
      {tab === "Library" && (
        <IslamicBooksSection
          todayPages={day.bookPages || 0}
          onSetPages={(n) => setCount("bookPages", n)}
          onLogPages={(n) => setCount("bookPages", (day.bookPages || 0) + n)}
          onResetPages={() => setDay((d) => ({ ...d, bookPages: 0 }))}
        />
      )}
    </div>
  );
}

type MuslimStats = ReturnType<typeof buildStatsShape>;
function buildStatsShape() {
  return {
    prayers: historyStats<MuslimDay>("muslim:", () => false),
    quran: historyStats<MuslimDay>("muslim:", () => false),
    book: historyStats<MuslimDay>("muslim:", () => false),
    missedPrayers30: 0,
    prayersToday: 0,
    prayerSeries: [] as number[],
  };
}

function OverviewSection({
  day,
  stats,
  verse,
}: {
  day: MuslimDay;
  stats: MuslimStats;
  verse: { arabic: string; en: string; ref: string };
}) {
  const quranGoal = getItem<number>("muslim:quranGoalPages", 5);
  const bookGoal = getItem<number>("muslim:islamicBookGoalPages", 10);
  const adhkarDone = Number(!!day.morningAdhkar) + Number(!!day.eveningAdhkar);

  return (
    <>
      <section className="overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/12 via-card to-card p-5 shadow-sm">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
          Verse of the day
        </p>
        <p className="mt-3 font-arabic text-3xl leading-relaxed text-foreground">
          {verse.arabic}
        </p>
        <p className="mt-3 text-sm italic leading-snug text-foreground/90">“{verse.en}”</p>
        <p className="mt-1 text-xs text-muted-foreground">— {verse.ref}</p>
      </section>

      <SectionCard title="Muslim dashboard · last 30 days">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile
            label="Prayers today"
            value={`${stats.prayersToday}/5`}
            tone={stats.prayersToday === 5 ? "good" : "bad"}
            sub={stats.prayersToday === 5 ? "complete" : `${5 - stats.prayersToday} left`}
          />
          <StatTile
            label="Missed prayers"
            value={String(stats.missedPrayers30)}
            tone={stats.missedPrayers30 ? "bad" : "good"}
            sub="excluding today"
          />
          <StatTile
            label="Qur'an today"
            value={stats.quran.doneToday ? "Yes" : "No"}
            tone={stats.quran.doneToday ? "good" : "bad"}
            sub={`${stats.quran.streak}d streak`}
          />
          <StatTile
            label="Without Qur'an"
            value={stats.quran.daysSince === null ? "30d+" : `${stats.quran.daysSince}d`}
            tone={(stats.quran.daysSince ?? 99) > 1 ? "bad" : "good"}
            sub="since last read"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <GoalBar
            label="Daily Qur'an reading"
            detail={`${day.quranPages || 0}/${quranGoal} pages`}
            pct={(day.quranPages || 0) / Math.max(1, quranGoal)}
          />
          <GoalBar
            label="Islamic book reading"
            detail={`${day.bookPages || 0}/${bookGoal} pages`}
            pct={(day.bookPages || 0) / Math.max(1, bookGoal)}
          />
        </div>
      </SectionCard>

      <SectionCard title="Discipline trends">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile label="Prayer streak" value={`${stats.prayers.streak}d`} sub={`best ${stats.prayers.bestStreak}d`} tone="primary" />
          <StatTile label="Book streak" value={`${stats.book.streak}d`} sub={`${stats.book.missedDays} missed`} />
          <StatTile label="Adhkar" value={`${adhkarDone}/2`} tone={adhkarDone === 2 ? "good" : "default"} sub="morning + evening" />
          <StatTile label="Prayer rate" value={`${Math.round(stats.prayers.rate * 100)}%`} sub="30 days" tone="primary" />
        </div>
        <div className="pt-2">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Prayers per day · last 14 days
            </p>
            <span className="text-xs text-muted-foreground">goal 5</span>
          </div>
          <Sparkline values={stats.prayerSeries} goal={5} />
        </div>
        <div className="pt-1">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Complete-prayer consistency
          </p>
          <StreakStats hist={stats.prayers} />
        </div>
      </SectionCard>
    </>
  );
}

function PrayersSection({
  day,
  setDay,
  toggle,
  setCount,
}: {
  day: MuslimDay;
  setDay: (u: MuslimDay | ((p: MuslimDay) => MuslimDay)) => void;
  toggle: (key: keyof MuslimDay) => void;
  setCount: (key: keyof MuslimDay, value: number) => void;
}) {
  const done = PRAYER_KEYS.filter((key) => !!day[key]).length;
  const markAll = () =>
    setDay((d) => ({
      ...d,
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    }));

  return (
    <>
      <SectionCard
        title={`Prayers · ${done}/5`}
        right={
          <button
            onClick={markAll}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-accent"
          >
            Mark all
          </button>
        }
        onReset={() =>
          setDay((d) => ({
            ...d,
            fajr: false,
            dhuhr: false,
            asr: false,
            maghrib: false,
            isha: false,
          }))
        }
      >
        <GoalBar label="Daily prayer completion" detail={`${done}/5`} pct={done / 5} />
        <div className="grid grid-cols-5 gap-2">
          {PRAYERS.map(([key, en, ar]) => {
            const on = !!day[key];
            return (
              <button
                key={key}
                onClick={() => toggle(key)}
                className={cn(
                  "flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-2xl border px-1 shadow-sm transition-all active:scale-95",
                  on
                    ? "border-primary bg-primary text-primary-foreground shadow-primary/20"
                    : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent/50",
                )}
              >
                <span className="w-full text-center text-[clamp(9px,2.6vw,12px)] font-bold leading-tight">
                  {en}
                </span>
                <span
                  className={cn(
                    "font-arabic text-[clamp(11px,3vw,15px)] leading-none",
                    on ? "text-primary-foreground/85" : "text-primary",
                  )}
                >
                  {ar}
                </span>
                {on && <Check className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Tap each prayer when completed. Navy means done.
        </p>
      </SectionCard>

      <SectionCard
        title="Sunnah & night prayers"
        onReset={() => setDay((d) => ({ ...d, duha: false, rawatib: false, tahajjud: false, witr: false }))}
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {EXTRA_PRAYERS.map(([key, en, ar]) => (
            <button
              key={key}
              onClick={() => toggle(key)}
              className={cn(
                "rounded-2xl border p-3 text-left transition-colors",
                day[key]
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-accent/50",
              )}
            >
              <div className="text-sm font-semibold">{en}</div>
              <div className={cn("mt-1 font-arabic text-lg", day[key] ? "text-primary-foreground/80" : "text-primary")}>{ar}</div>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Qada make-up tracker">
        <Counter
          label="Missed prayers made up"
          value={day.qadaMadeUp || 0}
          onDelta={(x) => setCount("qadaMadeUp", (day.qadaMadeUp || 0) + x)}
          onSet={(v) => setCount("qadaMadeUp", v)}
        />
        <p className="text-xs text-muted-foreground">
          Count any make-up prayer you complete today. Pair it with the next obligatory prayer to build momentum.
        </p>
      </SectionCard>
    </>
  );
}

function QuranSection({
  day,
  setCount,
}: {
  day: MuslimDay;
  setCount: (key: keyof MuslimDay, value: number) => void;
}) {
  const [goalPages, setGoalPages] = useStore<number>("muslim:quranGoalPages", 5);
  const [goalRevision, setGoalRevision] = useStore<number>("muslim:quranGoalRevision", 2);
  const [progress, setProgress] = useStore<Record<number, SurahProgress>>("muslim:quranProgress", {});
  const [plans, setPlans] = useStore<MemorisationPlan[]>("muslim:memorisationPlans", []);
  const [joinedChallenges, setJoinedChallenges] = useStore<Record<string, boolean>>("muslim:quranChallenges", {});
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | "Reading" | "Revision" | "Memorisation">("All");
  const [selectedJuz, setSelectedJuz] = useState(1);
  const [planSurah, setPlanSurah] = useState(1);
  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(7);
  const [dailyTarget, setDailyTarget] = useState(1);
  const [deadline, setDeadline] = useState("");

  const pages = day.quranPages || 0;
  const revision = day.quranRevision || 0;
  const quranHist = historyStats<MuslimDay>("muslim:", (v) => (v?.quranPages || 0) > 0);

  const totals = useMemo(() => {
    let read = 0;
    let revised = 0;
    let memorised = 0;
    let memorisedAyahs = 0;
    for (const surah of SURAHS) {
      const p = progress[surah.id];
      if (p?.read) read++;
      if (p?.revised) revised++;
      const ayahs = p?.memorised ? surah.ayahs : Math.min(surah.ayahs, p?.memorisedAyahs || 0);
      if (p?.memorised || ayahs >= surah.ayahs) memorised++;
      memorisedAyahs += ayahs;
    }
    return { read, revised, memorised, memorisedAyahs };
  }, [progress]);

  const [juzStart, juzEnd] = JUZ_SURAH_RANGES[selectedJuz - 1];
  const visibleSurahs = SURAHS.filter((surah) => {
    if (surah.id < juzStart || surah.id > juzEnd) return false;
    const p = progress[surah.id];
    const matchesQuery =
      !query.trim() ||
      surah.name.toLowerCase().includes(query.toLowerCase()) ||
      surah.english.toLowerCase().includes(query.toLowerCase()) ||
      surah.arabic.includes(query.trim());
    if (!matchesQuery) return false;
    if (filter === "Reading") return !!p?.read;
    if (filter === "Revision") return !!p?.revised;
    if (filter === "Memorisation") return !!p?.memorised || (p?.memorisedAyahs || 0) > 0;
    return true;
  });

  const updateSurah = (id: number, patch: Partial<SurahProgress>) =>
    setProgress((current) => ({ ...current, [id]: { ...current[id], ...patch } }));

  const selectedSurah = SURAHS.find((s) => s.id === planSurah) || SURAHS[0];

  const challenges = [
    {
      id: "juz-amma",
      title: "Juz Amma builder",
      description: "Read every surah from An-Naba to An-Nas.",
      progress: SURAHS.filter((s) => s.id >= 78 && progress[s.id]?.read).length / 37,
      detail: `${SURAHS.filter((s) => s.id >= 78 && progress[s.id]?.read).length}/37 surahs`,
    },
    {
      id: "kahf-friday",
      title: "Al-Kahf every Friday",
      description: "Keep a weekly rhythm with Surah Al-Kahf.",
      progress: progress[18]?.read ? 1 : 0,
      detail: progress[18]?.read ? "Read this week" : "Not read yet",
    },
    {
      id: "30-day-reader",
      title: "30-day Qur'an streak",
      description: "Read at least one page every day for 30 days.",
      progress: Math.min(1, quranHist.streak / 30),
      detail: `${quranHist.streak}/30 days`,
    },
    {
      id: "baqarah-hifz",
      title: "Al-Baqarah memorisation",
      description: "Long-term hifz challenge with ayah-by-ayah progress.",
      progress: (progress[2]?.memorised ? 286 : progress[2]?.memorisedAyahs || 0) / 286,
      detail: `${progress[2]?.memorised ? 286 : progress[2]?.memorisedAyahs || 0}/286 ayahs`,
    },
  ];

  return (
    <>
      <SectionCard title="Qur'an command center">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile label="Read" value={`${totals.read}/114`} tone="primary" />
          <StatTile label="Revised" value={`${totals.revised}/114`} tone="primary" />
          <StatTile label="Memorised" value={`${totals.memorised}/114`} tone="good" />
          <StatTile label="Ayahs hifz" value={String(totals.memorisedAyahs)} sub={`of ${SURAHS.reduce((s, x) => s + x.ayahs, 0)}`} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <GoalBar label="Reading goal" detail={`${pages}/${goalPages} pages`} pct={pages / Math.max(1, goalPages)} />
          <GoalBar label="Revision goal" detail={`${revision}/${goalRevision} pages`} pct={revision / Math.max(1, goalRevision)} />
        </div>
      </SectionCard>

      <SectionCard title="Daily reading & revision">
        <div className="grid grid-cols-2 gap-2">
          <label className="rounded-xl border border-border bg-background p-3">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Pages goal</span>
            <NumberInput value={goalPages} onChange={(n) => setGoalPages(Math.max(1, n))} ariaLabel="Daily Qur'an pages goal" className="mt-1 w-full py-1" />
          </label>
          <label className="rounded-xl border border-border bg-background p-3">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Revision goal</span>
            <NumberInput value={goalRevision} onChange={(n) => setGoalRevision(Math.max(1, n))} ariaLabel="Daily revision pages goal" className="mt-1 w-full py-1" />
          </label>
        </div>
        <Counter label="Pages read today" value={pages} onDelta={(x) => setCount("quranPages", pages + x)} onSet={(v) => setCount("quranPages", v)} />
        <Counter label="Revision pages today" value={revision} onDelta={(x) => setCount("quranRevision", revision + x)} onSet={(v) => setCount("quranRevision", v)} />
        <Counter label="Total ayat memorised" value={day.ayatMemorised || 0} onDelta={(x) => setCount("ayatMemorised", (day.ayatMemorised || 0) + x)} onSet={(v) => setCount("ayatMemorised", v)} />
      </SectionCard>

      <SectionCard title="Memorisation plans">
        <div className="rounded-2xl border border-border bg-background p-3">
          <div className="grid gap-2 sm:grid-cols-[1fr_90px_90px_90px]">
            <select
              value={planSurah}
              onChange={(e) => {
                const id = Number(e.target.value);
                const surah = SURAHS.find((s) => s.id === id) || SURAHS[0];
                setPlanSurah(id);
                setFromAyah(1);
                setToAyah(surah.ayahs);
              }}
              className="rounded-md border border-input bg-background px-2 py-2 text-sm"
              aria-label="Plan surah"
            >
              {SURAHS.map((surah) => (
                <option key={surah.id} value={surah.id}>
                  {surah.id}. {surah.name}
                </option>
              ))}
            </select>
            <NumberInput value={fromAyah} min={1} max={selectedSurah.ayahs} onChange={setFromAyah} ariaLabel="From ayah" />
            <NumberInput value={toAyah} min={1} max={selectedSurah.ayahs} onChange={setToAyah} ariaLabel="To ayah" />
            <NumberInput value={dailyTarget} min={1} onChange={setDailyTarget} ariaLabel="Daily target" />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="rounded-md border border-input bg-background px-2 py-2 text-sm sm:col-span-3"
              aria-label="Deadline"
            />
            <button
              onClick={() => {
                const start = Math.max(1, Math.min(fromAyah, toAyah));
                const end = Math.min(selectedSurah.ayahs, Math.max(fromAyah, toAyah));
                setPlans((list) => [
                  ...list,
                  { id: uid(), surahId: selectedSurah.id, fromAyah: start, toAyah: end, dailyTarget, deadline: deadline || undefined, doneAyahs: 0 },
                ]);
              }}
              className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
            >
              Create plan
            </button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Selected: {selectedSurah.name} · {selectedSurah.ayahs} ayahs. Daily target: {dailyTarget} ayah/day.
          </p>
        </div>

        {plans.length === 0 ? (
          <p className="text-sm text-muted-foreground">No memorisation plan yet. Create one above.</p>
        ) : (
          <ul className="space-y-2">
            {plans.map((plan) => {
              const surah = SURAHS.find((s) => s.id === plan.surahId) || SURAHS[0];
              const total = Math.max(1, plan.toAyah - plan.fromAyah + 1);
              const done = Math.min(total, plan.doneAyahs);
              return (
                <li key={plan.id} className="rounded-xl border border-border bg-background p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{surah.name} · {plan.fromAyah}–{plan.toAyah}</div>
                      <div className="text-xs text-muted-foreground">
                        {plan.dailyTarget}/day{plan.deadline ? ` · due ${plan.deadline}` : ""}
                      </div>
                    </div>
                    <button onClick={() => setPlans((l) => l.filter((x) => x.id !== plan.id))} className="text-destructive" aria-label="Delete plan">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3">
                    <GoalBar label="Memorised" detail={`${done}/${total} ayahs`} pct={done / total} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <NumberInput value={done} max={total} onChange={(n) => setPlans((l) => l.map((x) => x.id === plan.id ? { ...x, doneAyahs: n } : x))} ariaLabel="Ayahs memorised" className="w-24 py-1" />
                    <button
                      onClick={() => setPlans((l) => l.map((x) => x.id === plan.id ? { ...x, doneAyahs: Math.min(total, x.doneAyahs + x.dailyTarget) } : x))}
                      className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                    >
                      Log today +{plan.dailyTarget}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="Qur'an challenges">
        <div className="grid gap-2 sm:grid-cols-2">
          {challenges.map((challenge) => (
            <div key={challenge.id} className="rounded-2xl border border-border bg-background p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{challenge.title}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{challenge.description}</p>
                </div>
                <Target className="h-4 w-4 shrink-0 text-primary" />
              </div>
              <div className="mt-3">
                <GoalBar label="Progress" detail={challenge.detail} pct={challenge.progress} />
              </div>
              <button
                onClick={() => setJoinedChallenges((c) => ({ ...c, [challenge.id]: !c[challenge.id] }))}
                className={cn(
                  "mt-3 w-full rounded-lg px-3 py-2 text-xs font-semibold",
                  joinedChallenges[challenge.id]
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card hover:bg-accent/50",
                )}
              >
                {joinedChallenges[challenge.id] ? "Joined" : "Join challenge"}
              </button>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Surah tracker · all 114">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <div className="flex w-max gap-1.5" role="tablist" aria-label="Quran Juz selector">
            {JUZ_SURAH_RANGES.map(([start, end], index) => {
              const juz = index + 1;
              const range = SURAHS.filter((surah) => surah.id >= start && surah.id <= end);
              const completed = range.filter((surah) => progress[surah.id]?.read).length;
              return (
                <button
                  key={juz}
                  type="button"
                  role="tab"
                  aria-selected={selectedJuz === juz}
                  onClick={() => setSelectedJuz(juz)}
                  className={cn(
                    "h-11 min-w-16 shrink-0 rounded-xl border px-2 text-xs font-semibold",
                    selectedJuz === juz
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-accent",
                  )}
                >
                  <span className="block">Juz {juz}</span>
                  <span className="block text-[9px] font-normal opacity-75">{completed}/{range.length} read</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_170px]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search surah, meaning or Arabic…"
              className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm"
            />
          </label>
          <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="rounded-xl border border-input bg-background px-3 py-2.5 text-sm">
            {(["All", "Reading", "Revision", "Memorisation"] as const).map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="max-h-[34rem] space-y-2 overflow-y-auto overscroll-contain pr-1 [scrollbar-gutter:stable]">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card/95 py-2 text-xs backdrop-blur">
            <span className="font-semibold">Juz {selectedJuz}</span>
            <span className="text-muted-foreground">Surahs {juzStart}–{juzEnd} · {visibleSurahs.length} shown</span>
          </div>
          {visibleSurahs.map((surah) => {
            const p = progress[surah.id] || {};
            const memorisedAyahs = p.memorised ? surah.ayahs : Math.min(surah.ayahs, p.memorisedAyahs || 0);
            return (
              <article key={surah.id} className="rounded-2xl border border-border bg-background p-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 font-display text-sm font-bold text-primary">
                    {surah.id}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-semibold">{surah.name}</h3>
                      <p className="font-arabic text-xl leading-none text-primary">{surah.arabic}</p>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {surah.english} · {surah.ayahs} ayahs · {surah.revelation}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {([
                    ["read", "Read"],
                    ["revised", "Revised"],
                    ["memorised", "Memorised"],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => {
                        const next = !p[key];
                        updateSurah(surah.id, {
                          [key]: next,
                          ...(key === "memorised" ? { memorisedAyahs: next ? surah.ayahs : 0 } : {}),
                        });
                      }}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-semibold",
                        p[key]
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
                    <div className="h-full bg-primary" style={{ width: `${Math.round((memorisedAyahs / surah.ayahs) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] tabular-nums text-muted-foreground">{memorisedAyahs}/{surah.ayahs}</span>
                </div>
                {!p.memorised && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Hifz ayahs</span>
                    <NumberInput
                      value={memorisedAyahs}
                      max={surah.ayahs}
                      onChange={(n) => updateSurah(surah.id, { memorisedAyahs: n, memorised: n >= surah.ayahs })}
                      ariaLabel={`Memorised ayahs of ${surah.name}`}
                      className="w-24 py-1"
                    />
                  </div>
                )}
              </article>
            );
          })}
          {visibleSurahs.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">No surahs match this filter in Juz {selectedJuz}.</p>
          )}
        </div>
      </SectionCard>
    </>
  );
}

function AdhkarDhikrSection({
  day,
  setDay,
  toggle,
}: {
  day: MuslimDay;
  setDay: (u: MuslimDay | ((p: MuslimDay) => MuslimDay)) => void;
  toggle: (key: keyof MuslimDay) => void;
}) {
  const [adhkarList, setAdhkarList] = useStore<AdhkarItem[]>("muslim:adhkar", DEFAULT_ADHKAR);
  const setAdhkarCount = (id: string, value: number) =>
    setDay((d) => ({
      ...d,
      adhkarCounts: { ...(d.adhkarCounts || {}), [id]: Math.max(0, value) },
    }));
  const completed = adhkarList.filter((a) => (day.adhkarCounts?.[a.id] || 0) >= a.target).length;

  return (
    <>
      <SectionCard title="Adhkar rhythm">
        <div className="grid grid-cols-2 gap-2">
          <PillToggle active={!!day.morningAdhkar} onClick={() => toggle("morningAdhkar")} label="Morning Adhkar" />
          <PillToggle active={!!day.eveningAdhkar} onClick={() => toggle("eveningAdhkar")} label="Evening Adhkar" />
          <PillToggle active={!!day.hadith} onClick={() => toggle("hadith")} label="Hadith study" />
          <PillToggle active={!!day.dua} onClick={() => toggle("dua")} label="Dua study" />
        </div>
      </SectionCard>

      <SectionCard
        title={`Dhikr counters · ${completed}/${adhkarList.length}`}
        right={
          <AddAdhkar onAdd={(name, target) => setAdhkarList((l) => [...l, { id: uid(), name, target }])} />
        }
        onReset={() => setDay((d) => ({ ...d, adhkarCounts: {} }))}
      >
        {adhkarList.length === 0 ? (
          <p className="text-sm text-muted-foreground">No adhkar yet. Tap “Add adhkar”.</p>
        ) : (
          <ul className="space-y-2">
            {adhkarList.map((item) => (
              <AdhkarRow
                key={item.id}
                item={item}
                count={day.adhkarCounts?.[item.id] || 0}
                onDelta={(x) => setAdhkarCount(item.id, (day.adhkarCounts?.[item.id] || 0) + x)}
                onEdit={(name, target) => setAdhkarList((l) => l.map((x) => (x.id === item.id ? { ...x, name, target } : x)))}
                onDelete={() => {
                  setAdhkarList((l) => l.filter((x) => x.id !== item.id));
                  setDay((d) => {
                    const next = { ...(d.adhkarCounts || {}) };
                    delete next[item.id];
                    return { ...d, adhkarCounts: next };
                  });
                }}
              />
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}

function GuardsSection({
  day,
  setDay,
}: {
  day: MuslimDay;
  setDay: (u: MuslimDay | ((p: MuslimDay) => MuslimDay)) => void;
}) {
  const [guards, setGuards] = useStore<Guard[]>("muslim:guards:list", DEFAULT_GUARDS);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  const legacyValue = (id: string) => {
    if (id === "gaze") return !!day.gaze;
    if (id === "tongue") return !!day.tongue;
    if (id === "halal") return !!day.halal;
    return false;
  };
  const checked = (id: string) => day.guardChecks?.[id] ?? legacyValue(id);
  const done = guards.filter((g) => checked(g.id)).length;
  const hist = historyStats<MuslimDay>("muslim:", (v) =>
    guards.length > 0 && guards.every((g) => v?.guardChecks?.[g.id] ?? (g.id === "gaze" ? !!v?.gaze : g.id === "tongue" ? !!v?.tongue : g.id === "halal" ? !!v?.halal : false)),
  );

  const toggleGuard = (guard: Guard) => {
    const next = !checked(guard.id);
    setDay((d) => ({
      ...d,
      guardChecks: { ...(d.guardChecks || {}), [guard.id]: next },
      ...(guard.id === "gaze" ? { gaze: next } : {}),
      ...(guard.id === "tongue" ? { tongue: next } : {}),
      ...(guard.id === "halal" ? { halal: next } : {}),
    }));
  };

  return (
    <>
      <SectionCard title={`Personal guards · ${done}/${guards.length}`}>
        <div className="grid grid-cols-3 gap-2">
          <StatTile label="Kept today" value={String(done)} tone={done === guards.length && guards.length > 0 ? "good" : "default"} />
          <StatTile label="Perfect streak" value={`${hist.streak}d`} tone="primary" sub={`best ${hist.bestStreak}d`} />
          <StatTile label="Missed" value={String(hist.missedDays)} tone={hist.missedDays ? "bad" : "good"} sub="30d" />
        </div>
        <GoalBar label="Guard discipline" detail={`${done}/${guards.length}`} pct={guards.length ? done / guards.length : 0} />
      </SectionCard>

      <SectionCard title="Add a guard">
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Guard name" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why it matters" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <button
            onClick={() => {
              if (!name.trim()) return;
              setGuards((l) => [...l, { id: uid(), name: name.trim(), note: note.trim() || undefined }]);
              setName("");
              setNote("");
            }}
            className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
          >
            Add
          </button>
        </div>
      </SectionCard>

      <div className="space-y-2">
        {guards.map((guard) => (
          <GuardRow
            key={guard.id}
            guard={guard}
            active={checked(guard.id)}
            onToggle={() => toggleGuard(guard)}
            onEdit={(patch) => setGuards((l) => l.map((x) => (x.id === guard.id ? { ...x, ...patch } : x)))}
            onDelete={() => {
              if (!confirm(`Delete guard "${guard.name}"?`)) return;
              setGuards((l) => l.filter((x) => x.id !== guard.id));
            }}
          />
        ))}
      </div>
    </>
  );
}

function GuardRow({
  guard,
  active,
  onToggle,
  onEdit,
  onDelete,
}: {
  guard: Guard;
  active: boolean;
  onToggle: () => void;
  onEdit: (patch: Partial<Guard>) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(guard.name);
  const [note, setNote] = useState(guard.note || "");

  if (editing) {
    return (
      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="grid gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <button onClick={() => { if (name.trim()) onEdit({ name: name.trim(), note: note.trim() || undefined }); setEditing(false); }} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">Save</button>
            <button onClick={() => setEditing(false)} className="rounded-md border border-border px-3 py-2 text-sm">Cancel</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-2xl border p-3 transition-colors", active ? "border-primary bg-primary/10" : "border-border bg-card")}>
      <div className="flex items-start gap-3">
        <button onClick={onToggle} className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2", active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40")} aria-label={`Toggle ${guard.name}`}>
          {active && <Check className="h-3.5 w-3.5" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{guard.name}</div>
          {guard.note && <p className="mt-0.5 text-xs text-muted-foreground">{guard.note}</p>}
        </div>
        <button onClick={() => setEditing(true)} className="rounded-md border border-border p-1.5" aria-label="Edit guard">
          <Pencil className="h-4 w-4" />
        </button>
        <button onClick={onDelete} className="rounded-md border border-border p-1.5 text-destructive" aria-label="Delete guard">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function IslamicBooksSection({
  todayPages,
  onSetPages,
  onLogPages,
  onResetPages,
}: {
  todayPages: number;
  onSetPages: (n: number) => void;
  onLogPages: (n: number) => void;
  onResetPages: () => void;
}) {
  const [books, setBooks] = useStore<IslamicBook[]>("muslim:books", []);
  const [goal, setGoal] = useStore<number>("muslim:islamicBookGoalPages", 10);
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [cat, setCat] = useState(ISLAMIC_BOOK_CATEGORIES[0]);
  const [pages, setPages] = useState(300);
  const [selectedBook, setSelectedBook] = useState("");
  const [sessionPages, setSessionPages] = useState(5);

  const visible = category === "All" ? books : books.filter((b) => b.category === category);
  const finished = books.filter((b) => b.pages > 0 && b.read >= b.pages).length;
  const reading = books.length - finished;
  const hist = historyStats<MuslimDay>("muslim:", (v) => (v?.bookPages || 0) > 0);

  const logSession = () => {
    const n = Math.max(0, sessionPages);
    if (!selectedBook || n === 0) return;
    setBooks((list) => list.map((b) => (b.id === selectedBook ? { ...b, read: Math.min(b.pages, (b.read || 0) + n) } : b)));
    onLogPages(n);
  };

  return (
    <>
      <SectionCard title="Islamic reading dashboard" onReset={onResetPages}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile label="Reading" value={String(reading)} tone="primary" />
          <StatTile label="Finished" value={String(finished)} tone="good" />
          <StatTile label="Read streak" value={`${hist.streak}d`} sub={`${hist.missedDays} missed`} />
          <StatTile label="Today" value={`${todayPages}/${goal}`} sub="pages" tone={todayPages >= goal ? "good" : "default"} />
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
          <GoalBar label="Daily Islamic book goal" detail={`${todayPages}/${goal} pages`} pct={todayPages / Math.max(1, goal)} />
          <label className="rounded-xl border border-border bg-background p-2">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Goal</span>
            <NumberInput value={goal} min={1} onChange={setGoal} ariaLabel="Islamic book daily goal" className="mt-1 w-full py-1" />
          </label>
        </div>
      </SectionCard>

      <SectionCard title="Log a reading session">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_110px_auto]">
          <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="">Choose a book…</option>
            {books.map((book) => (
              <option key={book.id} value={book.id}>{book.title}</option>
            ))}
          </select>
          <NumberInput value={sessionPages} min={1} onChange={setSessionPages} ariaLabel="Session pages" />
          <button onClick={logSession} className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">
            Log pages
          </button>
        </div>
        <Counter label="Pages read today" value={todayPages} onDelta={(x) => onSetPages(todayPages + x)} onSet={onSetPages} />
      </SectionCard>

      <SectionCard
        title="Islamic library"
        right={
          <button onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold">
            {open ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {open ? "Close" : "Add book"}
          </button>
        }
      >
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" aria-label="Filter Islamic books">
          {["All", ...ISLAMIC_BOOK_CATEGORIES].map((c) => <option key={c}>{c}</option>)}
        </select>

        {open && (
          <div className="rounded-2xl border border-border bg-background p-3">
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="col-span-2 rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <input placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-md border border-input bg-background px-2 py-2 text-sm">
                {ISLAMIC_BOOK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <NumberInput value={pages} min={1} onChange={setPages} placeholder="Pages" ariaLabel="Total pages" />
              <button
                onClick={() => {
                  if (!title.trim()) return;
                  setBooks((l) => [...l, { id: uid(), title: title.trim(), author: author.trim(), category: cat, pages, read: 0, notes: "" }]);
                  setTitle("");
                  setAuthor("");
                  setPages(300);
                  setOpen(false);
                }}
                className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No books in this category yet.</p>
        ) : (
          <div className="space-y-3">
            {visible.map((book) => {
              const pct = Math.round(Math.min(1, book.read / Math.max(1, book.pages)) * 100);
              return (
                <article key={book.id} className="rounded-2xl border border-border bg-background p-3">
                  <div className="flex items-start gap-3">
                    <div className="grid h-14 w-11 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold">{book.title}</h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {book.author ? `${book.author} · ` : ""}<span className="text-primary">{book.category}</span>
                      </p>
                    </div>
                    <button onClick={() => confirm(`Delete "${book.title}"?`) && setBooks((l) => l.filter((x) => x.id !== book.id))} className="text-destructive" aria-label={`Delete ${book.title}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <NumberInput value={book.read} max={book.pages || undefined} onChange={(n) => setBooks((l) => l.map((x) => x.id === book.id ? { ...x, read: n } : x))} ariaLabel={`Pages read of ${book.title}`} className="w-24 py-1" />
                    <span className="text-muted-foreground">/ {book.pages} pages · {pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--ring-track)]">
                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <textarea
                    value={book.notes || ""}
                    onChange={(e) => setBooks((l) => l.map((x) => x.id === book.id ? { ...x, notes: e.target.value } : x))}
                    placeholder="Key notes, benefits, quotes…"
                    rows={2}
                    className="mt-3 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-xs"
                  />
                </article>
              );
            })}
          </div>
        )}
      </SectionCard>
    </>
  );
}

function AdhkarRow({
  item,
  count,
  onDelta,
  onEdit,
  onDelete,
}: {
  item: AdhkarItem;
  count: number;
  onDelta: (x: number) => void;
  onEdit: (name: string, target: number) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [target, setTarget] = useState(item.target);
  const pct = Math.round(Math.min(1, count / Math.max(1, item.target)) * 100);
  const reached = count >= item.target && item.target > 0;

  if (editing) {
    return (
      <li className="rounded-xl border border-border bg-background p-3">
        <div className="flex items-center gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm" />
          <NumberInput value={target} onChange={setTarget} ariaLabel="Target count" className="w-20 py-1" />
          <button onClick={() => { if (name.trim()) onEdit(name.trim(), target); setEditing(false); }} className="rounded-md bg-primary p-1.5 text-primary-foreground" aria-label="Save">
            <Check className="h-4 w-4" />
          </button>
          <button onClick={() => { setName(item.name); setTarget(item.target); setEditing(false); }} className="rounded-md border border-border p-1.5" aria-label="Cancel">
            <X className="h-4 w-4" />
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className={cn("rounded-xl border p-3 transition-colors", reached ? "border-primary bg-primary/10" : "border-border bg-background")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">{item.name}</div>
          <div className="text-xs tabular-nums text-muted-foreground">
            {count} / {item.target} {reached && <span className="text-primary">· done ✓</span>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button onClick={() => onDelta(-1)} className="rounded-md border border-border p-1.5 hover:bg-accent" aria-label="Decrement">
            <Minus className="h-4 w-4" />
          </button>
          <button onClick={() => onDelta(1)} className="rounded-md bg-primary p-1.5 text-primary-foreground hover:opacity-90" aria-label="Increment">
            <Plus className="h-4 w-4" />
          </button>
          <button onClick={() => setEditing(true)} className="rounded-md border border-border p-1.5 hover:bg-accent" aria-label="Edit">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => { if (confirm(`Delete "${item.name}"?`)) onDelete(); }} className="rounded-md border border-border p-1.5 text-destructive hover:bg-destructive/10" aria-label="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-3">
        <input
          type="range"
          min={0}
          max={Math.max(1, item.target)}
          value={Math.min(count, Math.max(1, item.target))}
          onChange={(e) => onDelta(Number(e.target.value) - count)}
          aria-label={`${item.name} count`}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--ring-track)] accent-primary"
          style={{ background: `linear-gradient(to right, var(--color-primary) ${pct}%, var(--color-ring-track) ${pct}%)` }}
        />
        <div className="mt-1 flex justify-between text-[10px] tabular-nums text-muted-foreground">
          <span>0</span>
          <span>{pct}%</span>
          <span>{item.target}</span>
        </div>
      </div>
    </li>
  );
}

function AddAdhkar({ onAdd }: { onAdd: (name: string, target: number) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState(33);
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-accent">
        <Plus className="h-3 w-3" /> Add adhkar
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <input autoFocus placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="w-32 rounded-md border border-input bg-background px-2 py-1 text-xs" />
      <NumberInput value={target} onChange={setTarget} ariaLabel="Target" className="w-16 py-1 text-xs" />
      <button onClick={() => { if (name.trim()) onAdd(name.trim(), target); setName(""); setTarget(33); setOpen(false); }} className="rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground">Add</button>
      <button onClick={() => setOpen(false)} className="rounded-md border border-border px-2 py-1 text-xs">Cancel</button>
    </div>
  );
}

// ------------- Shared UI helpers used across the app -------------
export { SectionCard };

export function PillToggle({
  active,
  onClick,
  label,
  square,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  square?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-xl border text-center font-medium leading-tight transition-colors",
        square
          ? "flex aspect-square w-full items-center justify-center break-words px-1 text-[clamp(10px,3vw,13px)]"
          : "p-3 text-sm",
        active
          ? "border-primary bg-primary text-primary-foreground shadow-sm"
          : "border-border bg-background text-foreground hover:bg-accent/40",
      )}
    >
      <span className={square ? "block w-full leading-tight" : undefined}>{label}</span>
    </button>
  );
}

export function Counter({
  label,
  value,
  onDelta,
  onSet,
}: {
  label: string;
  value: number;
  onDelta: (x: number) => void;
  onSet?: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        {onSet ? (
          <NumberInput value={value} onChange={onSet} ariaLabel={label} className="mt-1 w-24 py-1 font-display text-xl font-bold" />
        ) : (
          <div className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button onClick={() => onDelta(-1)} className="rounded-md border border-border p-2 hover:bg-accent" aria-label="Minus">
          <Minus className="h-4 w-4" />
        </button>
        <button onClick={() => onDelta(1)} className="rounded-md bg-primary p-2 text-primary-foreground hover:opacity-90" aria-label="Plus">
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent">
      <RotateCcw className="h-3 w-3" /> Reset day
    </button>
  );
}
