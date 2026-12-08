import { createFileRoute, Link, Outlet, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BottomNav, workspaceTabs } from "@/components/BottomNav";
import { Bell, ChevronRight, Cloud, CloudOff, Layers, LoaderCircle, Moon, Search, Sun } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAccountName, useAccount } from "@/components/AccountProvider";
import { AccountControls } from "@/components/AccountControls";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      sessionStorage.setItem("architect:return-to", location.pathname);
      throw redirect({ to: "/auth" });
    }
  },
  component: Shell,
});

function Shell() {
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [glass, setGlass] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const section = workspaceTabs.find((tab) => pathname.startsWith(tab.to))?.label ?? "Account";
  const { ready, loading, user, status } = useAccount();

  useEffect(() => {
    const saved = localStorage.getItem("theme:dark");
    const initial = saved === null ? true : saved === "1";
    setDark(initial);
    document.documentElement.classList.toggle("dark", initial);
    setCollapsed(localStorage.getItem("theme:sidebar-collapsed") === "1");
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme:dark", next ? "1" : "0");
  };

  const toggleSidebar = () => {
    setCollapsed((current) => {
      localStorage.setItem("theme:sidebar-collapsed", current ? "0" : "1");
      return !current;
    });
  };

  if (loading || !ready || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground" role="status">
        Connecting your workspace…
      </div>
    );
  }

  const accountName = getAccountName(user);
  const initial = accountName.charAt(0).toUpperCase();
  const syncLabel = {
    loading: "Connecting",
    synced: "Synced",
    syncing: "Saving",
    offline: "Offline",
    conflict: "Review sync",
  }[status];

  return (
    <div
      data-surface={glass ? "glass" : "solid"}
      className="desktop-workspace min-h-screen bg-background pb-28 pt-[calc(max(env(safe-area-inset-top),0.75rem)+2.75rem)] md:pb-10 md:pl-[var(--sidebar-width)] md:pt-20 md:transition-[padding] md:duration-200"
      style={{ "--sidebar-width": collapsed ? "5.5rem" : "15rem" } as CSSProperties}
    >
      <header className="workspace-topbar fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 bg-background/85 px-3 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur-xl md:left-[var(--sidebar-width)] md:h-20 md:border-b md:border-border/80 md:px-8 md:py-0 md:transition-[left] md:duration-200">
        <div className="hidden min-w-0 shrink-0 items-center gap-2 text-xs text-muted-foreground xl:flex"><span>The Architect</span><ChevronRight className="size-3" /><span className="font-medium text-foreground">{section}</span></div>
        <WorkspaceSearch />
        <div className="flex w-full items-center justify-between gap-3 md:w-auto md:justify-end md:gap-2">
          <div className="md:hidden"><AccountControls /></div>
          <Link
            to="/account"
            className="mr-2 hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground md:flex"
            title={syncLabel}
          >
            {status === "offline" ? (
              <CloudOff className="size-4" />
            ) : status === "syncing" || status === "loading" ? (
              <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
            ) : (
              <Cloud className="size-4 text-primary" />
            )}
            {syncLabel}
          </Link>
          <Button variant="outline" size="icon" className="hidden md:inline-flex" onClick={() => setGlass((value) => !value)} aria-label={glass ? "Use solid cards" : "Use glass cards"} title={glass ? "Use solid cards" : "Use glass cards"} aria-pressed={glass}><Layers className="size-4" /></Button>
          <div className="relative hidden md:block">
            <Button variant="outline" size="icon" aria-label="Workspace notifications" aria-expanded={notifications} onClick={() => setNotifications((value) => !value)}><Bell className="size-4" />{status === "conflict" && <span className="absolute right-1 top-1 size-2 rounded-full bg-destructive" />}</Button>
            {notifications && <div role="status" className="absolute right-0 top-12 w-72 rounded-2xl border border-border bg-popover p-5 shadow-xl"><p className="font-display text-base font-semibold">Workspace updates</p><p className="mt-2 text-sm text-muted-foreground">{status === "conflict" ? "Some changes need your review." : status === "offline" ? "You are offline. Changes will sync when connected." : status === "syncing" ? "Your latest changes are being saved." : "Your workspace is up to date."}</p><Link to="/account" onClick={() => setNotifications(false)} className="mt-4 inline-block text-xs font-semibold text-primary">View sync details →</Link></div>}
          </div>
          <Button variant="outline" size="icon" onClick={toggle} aria-label="Toggle theme" title="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Link
            to="/account"
            className="hidden items-center gap-2 rounded-full p-1 pr-3 transition-colors hover:bg-accent/60 md:flex"
            aria-label="Open Google account settings"
          >
            <span className="grid size-9 place-items-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">
              {initial}
            </span>
            <span className="hidden max-w-28 truncate text-xs font-semibold xl:block">{accountName}</span>
          </Link>
        </div>
      </header>
      <main id="workspace-content" className="mx-auto min-w-0 max-w-3xl md:max-w-[1500px] md:px-7 md:py-7 xl:px-9">
        <Outlet />
      </main>
      <BottomNav collapsed={collapsed} onToggle={toggleSidebar} />
    </div>
  );
}

function WorkspaceSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized
      ? workspaceTabs.filter((tab) => tab.label.toLowerCase().includes(normalized))
      : workspaceTabs;
  }, [query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      className="relative hidden w-full max-w-md md:block"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const first = results[0];
          if (!first) return;
          void navigate({ to: first.to });
          setQuery("");
          setOpen(false);
        }}
        className="flex h-11 items-center gap-3 rounded-xl border border-border bg-card px-4 shadow-sm transition-colors focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10"
      >
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search your workspace…"
          aria-label="Search workspace sections"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <kbd className="rounded-md border border-border bg-background px-2 py-0.5 text-[10px] text-muted-foreground">⌘ K</kbd>
      </form>
      {open && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] overflow-hidden rounded-2xl border border-border bg-popover p-2 shadow-xl">
          <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {query ? "Matching sections" : "Quick navigation"}
          </p>
          {results.length ? results.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                onClick={() => { setQuery(""); setOpen(false); }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-accent/60"
              >
                <Icon className="size-4 text-muted-foreground" />
                <span>{tab.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">{tab.group}</span>
              </Link>
            );
          }) : (
            <p className="px-3 py-4 text-sm text-muted-foreground">No workspace section matches “{query}”.</p>
          )}
        </div>
      )}
    </div>
  );
}
