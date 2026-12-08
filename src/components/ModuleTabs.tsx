import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type ModuleTab<T extends string = string> = {
  id: T;
  label: string;
  icon?: LucideIcon;
  badge?: string | number;
};

/**
 * Polished segmented navigation used inside major app modules.
 * Mobile-first: horizontally scrollable, large touch targets, no wrapping.
 */
export function ModuleTabs<T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel = "Section tabs",
}: {
  tabs: readonly ModuleTab<T>[];
  active: T;
  onChange: (tab: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="module-tabs sticky top-[calc(max(env(safe-area-inset-top),0.75rem)+3rem)] z-30 -mx-5 border-y border-border/70 bg-background/85 px-5 py-2 shadow-[0_10px_30px_-24px_var(--color-navy)] backdrop-blur-xl md:top-20 md:mx-0 md:rounded-none md:border-x-0 md:border-t-0 md:bg-background/95 md:px-0 md:py-0 md:shadow-none"
    >
      <div className="no-scrollbar flex snap-x gap-1 overflow-x-auto rounded-2xl border border-border bg-card/80 p-1 md:gap-6 md:rounded-none md:border-0 md:bg-transparent md:p-0">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.id)}
              className={cn(
                  "flex min-h-9 shrink-0 snap-start items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all md:min-h-10 md:gap-2 md:px-4 md:text-sm",
                "md:relative md:min-h-12 md:rounded-none md:px-0 md:py-3 md:after:absolute md:after:inset-x-0 md:after:bottom-0 md:after:h-0.5 md:after:bg-transparent",
                selected
                  ? "bg-primary text-primary-foreground shadow-sm md:bg-transparent md:text-foreground md:shadow-none md:after:bg-primary"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground md:hover:bg-transparent md:hover:text-foreground",
              )}
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                    selected
                      ? "bg-primary-foreground/15 text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
