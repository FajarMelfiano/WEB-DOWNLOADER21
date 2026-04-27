"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { Download, Files, FolderOutput, LayoutDashboard, LogOut } from "lucide-react";

import { cn } from "@/lib/utils";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

const links = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/files", label: "Files", icon: Files },
  { href: "/app/exports", label: "Exports", icon: FolderOutput }
];

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  async function handleLogout() {
    if (!hasSupabase) {
      router.push("/login");
      return;
    }

    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="panel flex flex-col gap-4 rounded-[28px] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-ink">
          <Download className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-accent2">Nexura</p>
          <p className="text-lg font-semibold text-white">Downloader Workspace</p>
        </div>
      </div>
      <nav className="flex flex-wrap gap-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href as Route}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition",
                pathname === link.href ? "bg-white text-ink" : "border border-white/10 text-white/75 hover:bg-white/5"
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={handleLogout}
        disabled={!hasSupabase}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/75 transition hover:bg-white/5"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </header>
  );
}
