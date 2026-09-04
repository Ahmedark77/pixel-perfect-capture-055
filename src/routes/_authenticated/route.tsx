import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Moon, Sun } from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: Shell,
});

function Shell() {
  const [dark, setDark] = useState(false);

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

  return (
    <div className="min-h-screen bg-background pb-28 pt-[calc(max(env(safe-area-inset-top),0.75rem)+2.75rem)]">
      {/* Fixed top bar keeps the theme toggle out of every page header */}
      <div className="fixed inset-x-0 top-0 z-50 flex justify-end bg-background/80 px-3 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur">
        <button
          onClick={toggle}
          aria-label="Toggle theme"
          className="rounded-full border border-border bg-card p-2 shadow-sm hover:bg-accent"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
      <div className="mx-auto max-w-3xl">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}

