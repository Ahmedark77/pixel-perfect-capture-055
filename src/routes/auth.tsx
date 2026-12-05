import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { lovable } from "@/integrations/lovable";
import { useAccount } from "@/components/AccountProvider";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Sign in", "Sign in to The Architect with your Google account."),
  component: AuthPage,
});

function AuthPage() {
  const { user, loading, error: accountError } = useAccount();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", localStorage.getItem("theme:dark") !== "0");
    if (!loading && user) {
      const stored = sessionStorage.getItem("architect:return-to");
      sessionStorage.removeItem("architect:return-to");
      const allowed = ["/dashboard", "/muslim", "/progress", "/physical", "/knowledge", "/finance", "/projects", "/schedule", "/programs", "/hard75", "/account"];
      const destination = allowed.find((path) => path === stored) ?? "/dashboard";
      void navigate({ to: destination });
    }
  }, [user, loading, navigate]);
  const signIn = async () => {
    setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (result.error) { setError("Google sign-in could not finish. Please try again."); setBusy(false); }
      else if (!result.redirected) setBusy(false);
    } catch { setError("Google sign-in could not finish. Please try again."); setBusy(false); }
  };
  return <main className="flex min-h-svh items-center justify-center bg-background px-6 py-12">
    <div className="w-full max-w-sm space-y-7">
      <img src="/app-icon-192.png" alt="" className="size-16 rounded-lg"/>
      <div><p className="text-xs font-medium uppercase text-muted-foreground">Your personal workspace</p><h1 className="mt-3 font-display text-4xl font-semibold">The Architect</h1></div>
      <GoogleSignInButton onClick={() => { void signIn(); }} disabled={busy || loading}/>
      {(error || accountError) && <p className="text-sm text-destructive" role="alert">{error || accountError}</p>}
    </div>
  </main>;
}