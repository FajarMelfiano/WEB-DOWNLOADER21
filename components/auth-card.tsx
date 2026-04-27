"use client";

import { FormEvent, useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";

import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export function AuthCard() {
  const router = useRouter();
  const supabase = useMemo(
    () =>
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ? createBrowserSupabaseClient()
        : null,
    []
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setMessage("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY first.");
      return;
    }

    setPending(true);
    setMessage(null);

    const payload = { email, password };
    const result =
      mode === "signin"
        ? await supabase.auth.signInWithPassword(payload)
        : await supabase.auth.signUp(payload);

    setPending(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setMessage(mode === "signup" ? "Account created. Check email confirmation if enabled." : "Login successful.");
    router.push("/app");
    router.refresh();
  }

  return (
    <div className="panel w-full max-w-md rounded-[32px] p-8 shadow-glow">
      <div className="mb-8 space-y-3">
        <p className="text-xs uppercase tracking-[0.3em] text-accent2">Workspace access</p>
        <h1 className="text-3xl font-semibold text-white">Sign in to downloader</h1>
        <p className="text-sm leading-6 text-white/60">
          Use Supabase Auth to create an account or continue to your workspace.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2">
          <span className="text-sm text-white/75">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none ring-0 placeholder:text-white/30"
            placeholder="team@company.com"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm text-white/75">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none ring-0 placeholder:text-white/30"
            placeholder="Minimum 6 characters"
          />
        </label>
        {message ? <p className="text-sm text-white/65">{message}</p> : null}
        <button
          type="submit"
          disabled={pending || !supabase}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3 font-semibold text-ink transition hover:bg-[#8df5bf] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setMode((value) => (value === "signin" ? "signup" : "signin"))}
        className="mt-4 text-sm text-accent2"
      >
        {mode === "signin" ? "Need an account? Switch to sign up" : "Already have an account? Switch to sign in"}
      </button>
    </div>
  );
}
