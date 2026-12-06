import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Moon, Sun } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/components/AccountProvider";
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
  const { ready, loading, user } = useAccount();

  useEffect(() => {
    const saved = localStorage.getItem("theme:dark");
    const initial = saved === null ? true : saved === "1";
    setDark(initial);
    document.documentElement.classList.toggle("dark", initial);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme:dark", next ? "1" : "0");
  };

  if (loading || !ready || !user) return <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground" role="status">Connecting your workspace…</div>;

  return (
    <div className="min-h-screen bg-background pb-28 pt-[calc(max(env(safe-area-inset-top),0.75rem)+2.75rem)] lg:pl-60 lg:pt-20 lg:pb-10">
      {/* Fixed top bar keeps the theme toggle out of every page header */}
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 bg-background/80 px-3 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur lg:left-60 lg:h-20 lg:border-b lg:border-border lg:px-8 lg:py-0">
        <div className="hidden lg:block"><p className="text-sm font-semibold">Your workspace</p><p className="mt-0.5 text-xs text-muted-foreground">Plan with intention. Build with consistency.</p></div>
        <div className="flex w-full items-center justify-between gap-3 lg:w-auto lg:justify-end">
        <AccountControls />
        <Button variant="outline" size="icon"
          onClick={toggle}
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        </div>
      </div>
      <main id="workspace-content" className="mx-auto min-w-0 max-w-3xl lg:max-w-7xl lg:px-3 lg:py-4 xl:px-6">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

