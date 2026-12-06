import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { cloudStateAdapter } from "@/lib/cloud-state";
import { SyncEngine, type StateRow, type PendingEdit, type SyncStatus } from "@/lib/sync-engine";
import { appKeys, applyCloudValue, attachStoreSync, clearAppCache } from "@/lib/store";

type Account = { user: User | null; loading: boolean; ready: boolean; status: SyncStatus; engine: SyncEngine | null; error: string | null };
const AccountContext = createContext<Account>({ user: null, loading: true, ready: false, status: "loading", engine: null, error: null });
export const useAccount = () => useContext(AccountContext);

/** Display the name Google already supplied; no separate profile is created. */
export function getAccountName(user: User | null): string {
  const metadata = user?.user_metadata as Record<string, unknown> | undefined;
  const fullName = metadata?.full_name;
  if (typeof fullName === "string" && fullName.trim()) return fullName.trim();
  const emailName = user?.email?.split("@")[0];
  return emailName || "My account";
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<SyncStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const engineRef = useRef<SyncEngine | null>(null);

  useEffect(() => {
    let active = true;
    let serial = 0;
    async function verify() {
      const current = ++serial;
      const { data, error: authError } = await supabase.auth.getUser();
      if (!active || current !== serial) return;
      setUser(data.user);
      setError(authError && authError.name !== "AuthSessionMissingError" ? "Could not check your account. Please try again." : null);
      setLoading(false);
    }
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // Never await another Auth call inside the Auth event's internal lock.
      window.setTimeout(() => {
        if (!active) return;
        if (event === "SIGNED_OUT") {
          engineRef.current?.stop();
          attachStoreSync(null);
          clearAppCache();
          setReady(false);
          setUser(null);
          queryClient.clear();
        }
        void verify().then(() => { if (active) void router.invalidate(); });
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
      }, 0);
    });
    void verify();
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [router, queryClient]);

  const userId = user?.id;
  useEffect(() => {
    if (loading) return;
    let active = true;
    setReady(false);
    attachStoreSync(null);
    engineRef.current?.stop();
    engineRef.current = null;
    // Preserve pre-account data for an explicit, non-destructive import.
    if (!localStorage.getItem("architect:cache-owner") && appKeys().length) {
      const legacy = Object.fromEntries(appKeys().map((key) => [key, localStorage.getItem(key)]));
      if (!localStorage.getItem("architect:legacy")) localStorage.setItem("architect:legacy", JSON.stringify(legacy));
    }
    clearAppCache();
    localStorage.setItem("architect:cache-owner", userId ?? "signed-out");
    if (!userId) { setStatus("loading"); return; }
    const cacheKey = `architect:sync:${userId}`;
    const engine = new SyncEngine(cloudStateAdapter(userId), (key, value, deleted) => {
      if (active) applyCloudValue(key, value, deleted);
    }, () => { if (active) setStatus(engine.status); }, (rows, pending) => {
      if (!active) return;
      try { localStorage.setItem(cacheKey, JSON.stringify({ rows, pending })); }
      catch { setError("Device storage is full. Keep this tab open until your changes finish syncing."); }
    });
    engineRef.current = engine;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const saved = JSON.parse(raw) as { rows: StateRow[]; pending: [string, PendingEdit][] };
        engine.restore(saved.rows, saved.pending);
      }
    } catch { setError("Could not restore this device's saved copy. Cloud data will be fetched."); }
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => { void engine.refresh(); }, 100);
    };
    let connectedBefore = false;
    const channel = supabase.channel(`app-state:${userId}`, { config: { private: true } })
      .on("broadcast", { event: "changed" }, refresh)
      .subscribe((state) => {
        if (state === "SUBSCRIBED") {
          if (connectedBefore) refresh();
          connectedBefore = true;
        }
      });
    void engine.refresh().then(() => {
      if (!active) return;
      attachStoreSync((key, value, deleted) => engine.edit(key, value, deleted));
      setReady(true);
    });
    const focus = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", focus);
    // Realtime is primary; retry unsent offline edits without polling synced data.
    const retry = window.setInterval(() => { if (engine.status === "offline") refresh(); }, 15000);
    return () => {
      active = false;
      engine.stop();
      attachStoreSync(null);
      if (refreshTimer) clearTimeout(refreshTimer);
      clearInterval(retry);
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", focus);
      void supabase.removeChannel(channel);
    };
  }, [userId, loading]);

  return <AccountContext.Provider value={{ user, loading, ready, status, engine: engineRef.current, error }}>{children}</AccountContext.Provider>;
}