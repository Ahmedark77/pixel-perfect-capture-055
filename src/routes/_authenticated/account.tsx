import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Cloud, Download, RefreshCw } from "lucide-react";
import { useAccount } from "@/components/AccountProvider";
import { SignOutButton } from "@/components/AccountControls";
import { Button } from "@/components/ui/button";
import { isAppKey } from "@/lib/sync-engine";
import { setItem } from "@/lib/store";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => pageHead("Account", "Manage your Google account, synced data, and device changes in The Architect."),
  component: AccountPage,
});
function AccountPage() {
  const { user, engine, status, error } = useAccount();
  const [message, setMessage] = useState("");
  const importLegacy = async () => {
    const raw = localStorage.getItem("architect:legacy");
    if (!raw) { setMessage("No previous device data to import."); return; }
    if (!window.confirm("Copy previous device data into this Google account? Existing cloud records will not be replaced.")) return;
    try {
      await engine?.refresh();
      if (!engine || engine.status === "offline") throw new Error("Offline");
      const legacy = JSON.parse(raw) as Record<string, string | null>;
      let imported = 0;
      for (const [key, value] of Object.entries(legacy)) {
        if (isAppKey(key) && value !== null && !engine.rows.has(key)) { setItem(key, JSON.parse(value)); imported++; }
      }
      await engine.flush();
      setMessage(`${imported} records copied. The original device backup is preserved.`);
    } catch { setMessage("Import could not finish. Reconnect and try again."); }
  };
  return <main className="space-y-7 px-5 py-6">
    <header><p className="text-xs uppercase text-muted-foreground">The Architect</p><h1 className="mt-2 font-display text-3xl font-semibold">Account</h1><p className="mt-2 break-all text-sm text-muted-foreground">{user?.email}</p></header>
    <section className="space-y-4 border-y border-border py-5">
      <h2 className="flex items-center gap-2 font-semibold"><Cloud className="size-5"/>Cloud sync</h2>
      <p className="text-sm text-muted-foreground" role="status">{{ loading: "Connecting…", synced: "All changes saved", syncing: "Saving changes…", offline: "Offline — changes are waiting on this device", conflict: "Conflicting edits need review" }[status]}</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { void engine?.refresh(); }}><RefreshCw/>Retry sync</Button><Button variant="outline" onClick={() => { void importLegacy(); }}><Download/>Import device data</Button></div>
      {message && <p className="text-sm text-muted-foreground" role="status">{message}</p>}
    </section>
    {engine && [...engine.conflicts].map(([key]) => <section className="space-y-3 border-b border-border pb-4" key={key}>
      <h2 className="break-all text-sm font-semibold">Conflicting edit: {key}</h2>
      <div className="grid gap-3 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">This device</p><pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(engine.pending.get(key)?.value, null, 2)}</pre></div><div><p className="text-xs text-muted-foreground">Cloud</p><pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(engine.conflicts.get(key)?.value, null, 2)}</pre></div></div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => engine.resolve(key, "cloud")}>Use cloud version</Button><Button onClick={() => engine.resolve(key, "local")}>Keep this device’s version</Button></div>
    </section>)}
    <SignOutButton/>
  </main>;
}