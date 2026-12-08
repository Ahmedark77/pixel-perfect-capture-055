import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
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
  PanelLeftClose,
  PanelLeftOpen,
  Cloud,
  CloudOff,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAccount } from "@/components/AccountProvider";

export const workspaceTabs = [
  { to: "/dashboard", label: "Overview", icon: Home, group: "Overview" },
  { to: "/muslim", label: "Muslim", icon: Moon, group: "Life systems" },
  { to: "/progress", label: "Progress", icon: TrendingUp, group: "Life systems" },
  { to: "/physical", label: "Physical", icon: Activity, group: "Life systems" },
  { to: "/knowledge", label: "Knowledge", icon: BookOpen, group: "Life systems" },
  { to: "/finance", label: "Finance", icon: Wallet, group: "Planning" },
  { to: "/projects", label: "Projects", icon: FolderKanban, group: "Planning" },
  { to: "/schedule", label: "Schedule", icon: CalendarDays, group: "Planning" },
  { to: "/programs", label: "Programs", icon: Trophy, group: "Planning" },
] as const;

type WorkspaceTab = (typeof workspaceTabs)[number];

type BottomNavProps = {
  collapsed?: boolean;
  onToggle?: () => void;
};

export function BottomNav({ collapsed = false, onToggle }: BottomNavProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { status } = useAccount();
  const isActive = (tab: WorkspaceTab) =>
    pathname === tab.to ||
    pathname.startsWith(tab.to + "/") ||
    (tab.to === "/programs" && pathname.startsWith("/hard75"));
  const syncLabel = {
    loading: "Connecting",
    synced: "All changes synced",
    syncing: "Saving changes",
    offline: "Saved on this device",
    conflict: "Sync needs review",
  }[status];

  useEffect(() => {
    const menu = menuRef.current;
    const pill = pillRef.current;
    if (!menu || !pill) return;
    const move = () => {
      const active = menu.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active) { gsap.set(pill, { opacity: 0 }); return; }
      const box = active.getBoundingClientRect();
      const parent = menu.getBoundingClientRect();
      gsap.to(pill, {
        y: box.top - parent.top + menu.scrollTop,
        height: box.height,
        opacity: 1,
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.42,
        ease: "power3.out",
        overwrite: true,
      });
    };
    move();
    const observer = new ResizeObserver(move);
    observer.observe(menu);
    return () => { observer.disconnect(); gsap.killTweensOf(pill); };
  }, [pathname, collapsed]);

  return (
    <nav
      aria-label="Primary"
      className="workspace-sidebar fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:inset-x-auto md:inset-y-0 md:left-0 md:flex md:w-[var(--sidebar-width)] md:flex-col md:border-r md:border-t-0 md:pb-0 md:transition-[width] md:duration-200"
    >
      <div className="hidden h-20 shrink-0 items-center gap-3 border-b border-border px-5 md:flex">
        <Link to="/dashboard" className="flex min-w-0 flex-1 items-center gap-3" aria-label="The Architect dashboard">
          <img src="/app-icon-192.png" alt="" className="size-10 shrink-0 rounded-xl" />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate font-display text-lg font-semibold">The Architect</span>
              <span className="block text-[11px] text-muted-foreground">Personal workspace</span>
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={onToggle}
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
      </div>

      <Link
        to="/account"
        className={cn(
          "mx-4 mt-5 hidden items-center gap-3 rounded-2xl border border-border bg-background p-3 transition-colors hover:border-primary/30 md:flex",
          collapsed && "mx-3 justify-center px-2",
        )}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
          <UserRound className="size-4" />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold">My workspace</span>
            <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">Google account · Cloud</span>
          </span>
        )}
      </Link>

      <ul className="mx-auto flex max-w-3xl items-stretch overflow-x-auto no-scrollbar md:hidden">
        {workspaceTabs.map((tab) => {
          const active = isActive(tab);
          const Icon = tab.icon;
          return (
            <li key={tab.to} className="min-w-[62px] flex-1">
              <Link
                to={tab.to}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className={cn("h-5 w-5", active && "stroke-[2.4]")} />
                <span className="whitespace-nowrap">{tab.to === "/dashboard" ? "Home" : tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div ref={menuRef} className="desktop-menu relative hidden min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-6 md:block">
        <div ref={pillRef} className="sidebar-active-pill pointer-events-none absolute inset-x-3 top-0 rounded-full bg-primary opacity-0" aria-hidden="true" />
        {(["Overview", "Life systems", "Planning"] as const).map((group) => (
          <div key={group} className="mb-5">
            {!collapsed && (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {group}
              </p>
            )}
            <ul className="space-y-1">
              {workspaceTabs.filter((tab) => tab.group === group).map((tab) => {
                const active = isActive(tab);
                const Icon = tab.icon;
                return (
                  <li key={tab.to}>
                    <Link
                      to={tab.to}
                      title={collapsed ? tab.label : undefined}
                      aria-label={collapsed ? tab.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative z-10 flex h-11 items-center gap-3 rounded-full px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                        collapsed && "justify-center px-0",
                        active
                          ? "font-semibold text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                      )}
                    >
                      <Icon className={cn("size-[18px] shrink-0", active && "stroke-[2.4]")} />
                      {!collapsed && <span>{tab.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="hidden shrink-0 border-t border-border p-3 md:block">
        <Link
          to="/account"
          className={cn(
            "block rounded-2xl bg-primary p-4 text-primary-foreground transition-opacity hover:opacity-95",
            collapsed && "grid place-items-center p-3",
          )}
          title={collapsed ? syncLabel : undefined}
        >
          <span className="flex items-center gap-2">
            {status === "offline" ? (
              <CloudOff className="size-4 shrink-0" />
            ) : status === "syncing" || status === "loading" ? (
              <LoaderCircle className="size-4 shrink-0 animate-spin motion-reduce:animate-none" />
            ) : (
              <Cloud className="size-4 shrink-0" />
            )}
            {!collapsed && <span className="text-xs font-semibold">Cloud workspace</span>}
          </span>
          {!collapsed && (
            <>
              <span className="mt-2 block text-[11px] text-primary-foreground/70">{syncLabel}</span>
              <span className="mt-3 block h-1 overflow-hidden rounded-full bg-primary-foreground/15">
                <span className={cn("block h-full rounded-full bg-primary-foreground transition-all", status === "synced" ? "w-full" : "w-2/3")} />
              </span>
            </>
          )}
        </Link>
      </div>
    </nav>
  );
}
