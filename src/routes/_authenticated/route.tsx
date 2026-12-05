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
    <div className="min-h-screen bg-background pb-28 pt-[calc(max(env(safe-area-inset-top),0.75rem)+2.75rem)]">
      {/* Fixed top bar keeps the theme toggle out of every page header */}
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 bg-background/80 px-3 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur">
        <AccountControls />
        <Button variant="outline" size="icon"
          onClick={toggle}
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
      <div className="mx-auto max-w-3xl">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}

