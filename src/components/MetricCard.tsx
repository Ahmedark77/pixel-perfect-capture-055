import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Info } from "lucide-react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";

/** Animate a single numeric value, leaving fractions, dates and descriptive text intact. */
export function AnimatedValue({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !/^([^\d]*)(-?\d[\d,]*(?:\.\d+)?)([^\d]*)$/.test(value)) return;
    const match = value.match(/^([^\d]*)(-?\d[\d,]*(?:\.\d+)?)([^\d]*)$/)!;
    const target = Number(match[2].replaceAll(",", ""));
    if (!Number.isFinite(target)) return;
    const counter = { number: 0 };
    const decimals = match[2].split(".")[1]?.length ?? 0;
    const tween = gsap.to(counter, { number: target, duration: .65, ease: "power2.out", onUpdate: () => {
      node.textContent = `${match[1]}${counter.number.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${match[3]}`;
    }, onComplete: () => { node.textContent = value; } });
    return () => { tween.kill(); node.textContent = value; };
  }, [value]);
  return <span ref={ref} aria-hidden="true">{value}</span>;
}

export function MetricCard({ label, value, icon, context, detail, progress, action, actionLabel = "View details", featured = false, tone = "default" }: {
  label: string; value: string; icon: ReactNode; context: string; detail: string; progress?: number; action?: () => void; actionLabel?: string; featured?: boolean; tone?: "default" | "good" | "bad";
}) {
  const [expanded, setExpanded] = useState(false);
  return <article className={cn("metric-card workspace-panel", featured && "metric-featured")}>
    <div className="flex items-center justify-between gap-3"><span className="metric-icon grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-muted/40">{icon}</span><button type="button" aria-label={`Explain ${label}`} aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="rounded-full p-2 text-muted-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring" title={detail}><Info className="size-4" /></button></div>
    <p className="mt-4 text-xs font-medium text-muted-foreground">{label}</p>
    <p aria-label={`${label}: ${value}`} className={cn("mt-2 font-display text-3xl font-semibold tracking-tight tabular-nums", !featured && tone === "good" && "text-success", !featured && tone === "bad" && "text-destructive")}><AnimatedValue value={value} /><span className="sr-only">{value}</span></p>
    <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{context}</p>
    {progress !== undefined && <div role="progressbar" aria-label={label} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-1.5 overflow-hidden rounded-full bg-ring-track"><div className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} /></div>}
    {expanded && <p className="metric-detail mt-4 border-t border-border pt-3 text-xs leading-relaxed" role="note">{detail}</p>}
    <button type="button" onClick={action ?? (() => setExpanded(!expanded))} className="metric-action mt-5 flex w-full items-center justify-between gap-3 border-t border-border pt-3 text-left text-xs font-medium">{action ? actionLabel : "Explore metric"}{action ? <ArrowUpRight className="size-4" /> : <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />}</button>
  </article>;
}
