import { useState } from "react";
import { useStore, uid } from "@/lib/store";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { SectionCard } from "@/components/SectionCard";

export type Quote = {
  id: string;
  text: string;
  author: string;
  category: string;
};

export const DEFAULT_QUOTES: Quote[] = [
  { id: "q1", text: "Indeed, with hardship comes ease.", author: "Qur'an 94:6", category: "Qur'an" },
  {
    id: "q2",
    text: "The strong is not the one who overcomes people by strength, but the one who controls himself in anger.",
    author: "Prophet ﷺ",
    category: "Hadith",
  },
  { id: "q3", text: "Discipline equals freedom.", author: "Jocko Willink", category: "Discipline" },
  { id: "q4", text: "Knowledge is power.", author: "Francis Bacon", category: "Knowledge" },
];

export function QuotesLibrary() {
  const [quotes, setQuotes] = useStore<Quote[]>("quotes:list", DEFAULT_QUOTES);
  const [categories, setCategories] = useStore<string[]>("quotes:categories", [
    "Qur'an",
    "Hadith",
    "Discipline",
    "Knowledge",
    "Focus",
    "Family",
  ]);
  const [filter, setFilter] = useState<string>("All");
  const [newCat, setNewCat] = useState("");
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [cat, setCat] = useState(categories[0] || "");

  const visible = quotes.filter((q) => filter === "All" || q.category === filter);

  return (
    <>
      <section className="grid grid-cols-3 gap-2">
        <MiniStat label="Quotes" value={String(quotes.length)} />
        <MiniStat label="Categories" value={String(categories.length)} />
        <MiniStat label="Shown today" value="1" sub="on dashboard" />
      </section>

      <SectionCard title="Add quote">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Quote text"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Author"
            className="min-w-0 rounded-md border border-input bg-background px-2 py-2 text-sm"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={() => {
              if (!text.trim()) return;
              setQuotes((l) => [
                ...l,
                { id: uid(), text: text.trim(), author: author.trim() || "—", category: cat },
              ]);
              setText("");
              setAuthor("");
            }}
            className="col-span-2 inline-flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add quote
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="Categories"
        right={
          <div className="flex items-center gap-1">
            <input
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="New"
              className="w-24 rounded-md border border-input bg-background px-2 py-1 text-xs"
            />
            <button
              onClick={() => {
                const v = newCat.trim();
                if (v && !categories.includes(v)) {
                  setCategories((l) => [...l, v]);
                  setNewCat("");
                }
              }}
              className="rounded-md bg-primary p-1.5 text-primary-foreground"
              aria-label="Add category"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap gap-1.5">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-full border px-2.5 py-1 text-[11px] ${
                filter === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </SectionCard>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No quotes in this category.
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((q) => (
            <QuoteRow
              key={q.id}
              quote={q}
              categories={categories}
              onEdit={(patch) =>
                setQuotes((l) => l.map((x) => (x.id === q.id ? { ...x, ...patch } : x)))
              }
              onDelete={() =>
                confirm("Delete this quote?") &&
                setQuotes((l) => l.filter((x) => x.id !== q.id))
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}

function MiniStat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-center">
      <div className="font-display text-xl font-bold tabular-nums text-primary">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

function QuoteRow({
  quote,
  categories,
  onEdit,
  onDelete,
}: {
  quote: Quote;
  categories: string[];
  onEdit: (patch: Partial<Quote>) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(quote.text);
  const [author, setAuthor] = useState(quote.author);
  const [cat, setCat] = useState(quote.category);

  if (editing) {
    return (
      <li className="rounded-2xl border border-border bg-card p-4 space-y-2">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="min-w-[120px] flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-1 text-sm"
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={() => {
              if (text.trim())
                onEdit({ text: text.trim(), author: author.trim() || "—", category: cat });
              setEditing(false);
            }}
            className="rounded-md bg-primary p-1.5 text-primary-foreground"
            aria-label="Save"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setText(quote.text);
              setAuthor(quote.author);
              setCat(quote.category);
              setEditing(false);
            }}
            className="rounded-md border border-border p-1.5"
            aria-label="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="rounded-2xl border border-border bg-card p-4">
      <p className="font-display text-lg leading-snug">"{quote.text}"</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-sm text-muted-foreground">
          — {quote.author} · {quote.category}
        </p>
        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => setEditing(true)}
            className="rounded-md border border-border p-1.5 hover:bg-accent"
            aria-label="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="rounded-md border border-border p-1.5 text-destructive"
            aria-label="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </li>
  );
}
