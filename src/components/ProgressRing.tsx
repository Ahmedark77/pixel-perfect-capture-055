import { cn } from "@/lib/utils";

type Props = {
  value: number; // 0..1
  size?: number;
  strokeWidth?: number;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  className?: string;
  onClick?: () => void;
};

export function ProgressRing({
  value,
  size = 92,
  strokeWidth = 8,
  label,
  sublabel,
  icon,
  className,
  onClick,
}: Props) {
  const clamped = Math.max(0, Math.min(1, value));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - clamped * c;
  const pct = Math.round(clamped * 100);

  const inner = (
    <div className="flex w-full flex-col items-center gap-1.5">
      {/* Fluid: never wider than its column, so rings can't overlap */}
      <div
        className="relative aspect-square w-full"
        style={{ maxWidth: size }}
      >
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full -rotate-90"
          preserveAspectRatio="xMidYMid meet"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--color-ring-track)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 600ms cubic-bezier(0.4,0,0.2,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {icon ? (
            <div className="text-primary/80">{icon}</div>
          ) : (
            <span className="font-display text-lg font-semibold text-foreground">{pct}%</span>
          )}
          {icon && (
            <span className="mt-0.5 font-display text-[11px] font-semibold tabular-nums">
              {pct}%
            </span>
          )}
        </div>
      </div>
      <div className="w-full text-center leading-tight">
        <div className="truncate text-[11px] font-semibold text-foreground">{label}</div>
        {sublabel && (
          <div className="truncate text-[10px] text-muted-foreground">{sublabel}</div>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={cn(
          "group w-full rounded-2xl p-1 transition-colors hover:bg-accent/60 active:scale-95",
          className,
        )}
      >
        {inner}
      </button>
    );
  }
  return <div className={cn("w-full p-1", className)}>{inner}</div>;
}
