import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cloud, CloudOff, LoaderCircle, UserRound, LogOut } from "lucide-react";
import { useAccount } from "./AccountProvider";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function AccountControls() {
  const { status } = useAccount();
  const label = { loading: "Connecting", synced: "Synced", syncing: "Saving", offline: "Offline · saved on device", conflict: "Review conflicting edits" }[status];
  return <div className="flex min-w-0 items-center gap-2">
    <Link to="/account" className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground" title={label}>
      {status === "offline" ? <CloudOff className="size-4 shrink-0"/> : status === "syncing" || status === "loading" ? <LoaderCircle className="size-4 shrink-0 animate-spin motion-reduce:animate-none"/> : <Cloud className="size-4 shrink-0"/>}
      <span className="truncate">{label}</span>
    </Link>
    <Button asChild variant="ghost" size="icon" title="Account"><Link to="/account" aria-label="Account"><UserRound/></Link></Button>
  </div>;
}

export function SignOutButton() {
  const { engine } = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const signOut = async () => {
    setBusy(true); setError("");
    try {
      await engine?.flush();
      if (engine?.pending.size && !window.confirm("Some edits have not reached the cloud. They will remain on this device for this account. Sign out?")) return;
      const result = await supabase.auth.signOut({ scope: "local" });
      if (result.error) throw result.error;
    } catch { setError("Could not sign out. Please try again."); }
    finally { setBusy(false); }
  };
  return <div><Button variant="outline" onClick={() => { void signOut(); }} disabled={busy}><LogOut/>Sign out</Button>{error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}</div>;
}