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
      className="sticky top-[calc(max(env(safe-area-inset-top),0.75rem)+3rem)] z-30 -mx-5 border-y border-border/70 bg-background/85 px-5 py-2 shadow-[0_10px_30px_-24px_var(--color-navy)] backdrop-blur-xl lg:top-20 lg:mx-0 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:bg-background/95 lg:px-0 lg:py-0 lg:shadow-none"
    >
      <div className="no-scrollbar flex snap-x gap-1 overflow-x-auto rounded-2xl border border-border bg-card/80 p-1 lg:gap-6 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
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
                  "flex min-h-9 shrink-0 snap-start items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all lg:min-h-10 lg:gap-2 lg:px-4 lg:text-sm",
                "lg:relative lg:min-h-12 lg:rounded-none lg:px-0 lg:py-3 lg:after:absolute lg:after:inset-x-0 lg:after:bottom-0 lg:after:h-0.5 lg:after:bg-transparent",
                selected
                  ? "bg-primary text-primary-foreground shadow-sm lg:bg-transparent lg:text-foreground lg:shadow-none lg:after:bg-primary"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground lg:hover:bg-transparent lg:hover:text-foreground",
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
