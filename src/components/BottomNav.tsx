import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  Moon,
  TrendingUp,
  Activity,
  BookOpen,
  Wallet,
  FolderKanban,
  CalendarDays,
  Trophy,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/muslim", label: "Muslim", icon: Moon },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/physical", label: "Physical", icon: Activity },
  { to: "/knowledge", label: "Knowledge", icon: BookOpen },
  { to: "/finance", label: "Finance", icon: Wallet },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/programs", label: "Programs", icon: Trophy },
  
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col lg:border-t-0 lg:border-r lg:bg-card lg:pb-0"
    >
      <Link to="/dashboard" className="hidden items-center gap-3 border-b border-border px-6 py-6 lg:flex">
        <img src="/app-icon-192.png" alt="" className="size-10 rounded-xl" />
        <span><span className="block font-display text-lg font-semibold">The Architect</span><span className="block text-xs text-muted-foreground">Personal workspace</span></span>
      </Link>
      <p className="hidden px-6 pt-7 pb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground lg:block">Workspace</p>
      <ul className="mx-auto flex max-w-3xl items-stretch overflow-x-auto no-scrollbar lg:mx-0 lg:max-w-none lg:flex-1 lg:flex-col lg:gap-1 lg:overflow-y-auto lg:px-3">
        {tabs.map((t) => {
          const active =
            pathname === t.to ||
            pathname.startsWith(t.to + "/") ||
            // legacy /hard75 still highlights Programs
            (t.to === "/programs" && pathname.startsWith("/hard75"));
          const Icon = t.icon;
          return (
            <li key={t.to} className="flex-1 min-w-[62px] lg:flex-none">
              <Link
                to={t.to}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring lg:h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm",
                  active
                    ? "text-primary lg:bg-primary/15 lg:font-semibold"
                    : "text-muted-foreground hover:text-foreground lg:hover:bg-accent/60",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className={cn("h-5 w-5", active && "stroke-[2.4]")} />
                <span className="whitespace-nowrap">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="hidden border-t border-border p-3 lg:block">
        <Link to="/account" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground"><UserRound className="size-5" />Account & sync</Link>
      </div>
    </nav>
  );
}
