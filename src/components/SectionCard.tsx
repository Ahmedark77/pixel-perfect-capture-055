import { RotateCcw } from "lucide-react";

export function SectionCard({
  title,
  children,
  onReset,
  right,
}: {
  title: string;
  children: React.ReactNode;
  onReset?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <section className="workspace-panel rounded-2xl border border-border bg-card p-3 md:p-5">
      <div className="mb-2 md:mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h2 className="min-w-0 truncate font-display text-lg font-semibold">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {right}
          {onReset && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
