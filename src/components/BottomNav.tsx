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
  Quote,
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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-3xl items-stretch overflow-x-auto no-scrollbar">
        {tabs.map((t) => {
          const active =
            pathname === t.to ||
            pathname.startsWith(t.to + "/") ||
            // legacy /hard75 still highlights Programs
            (t.to === "/programs" && pathname.startsWith("/hard75"));
          const Icon = t.icon;
          return (
            <li key={t.to} className="flex-1 min-w-[62px]">
              <Link
                to={t.to}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className={cn("h-5 w-5", active && "stroke-[2.4]")} />
                <span className="whitespace-nowrap">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
