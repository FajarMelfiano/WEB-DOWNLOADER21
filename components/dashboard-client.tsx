"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState, useTransition } from "react";
import { LoaderCircle, Search, WandSparkles } from "lucide-react";

import { JobCard } from "@/components/job-card";
import type { DownloadJobRow } from "@/lib/types";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export function DashboardClient({ initialJobs }: { initialJobs: DownloadJobRow[] }) {
  const router = useRouter();
  const supabase = useMemo(
    () =>
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ? createBrowserSupabaseClient()
        : null,
    []
  );
  const [jobs, setJobs] = useState(initialJobs);
  const [url, setUrl] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const channel = supabase
      .channel("download-jobs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "download_jobs" },
        () => {
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [router, supabase]);

  useEffect(() => {
    setJobs(initialJobs);
  }, [initialJobs]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      if (!supabase) {
        setError("Supabase environment variables are not configured.");
        return;
      }

      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url })
      });

      const payload = (await response.json()) as { error?: string; jobId?: string };

      if (!response.ok || !payload.jobId) {
        setError(payload.error || "Failed to create job.");
        return;
      }

      setUrl("");
      router.push(`/app/jobs/${payload.jobId}`);
      router.refresh();

      void fetch(`/api/jobs/${payload.jobId}/process`, {
        method: "POST"
      });
    });
  }

  return (
    <main className="space-y-6">
      <section className="panel rounded-[28px] p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.28em] text-accent2">Downloader control</p>
              <h1 className="text-4xl font-semibold text-white">Analyze a URL and capture files to your workspace.</h1>
              <p className="max-w-2xl text-sm leading-7 text-white/60">
                Single URL jobs detect direct file links, scrape regular pages with Firecrawl, and save matched assets into Supabase Storage.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="rounded-[28px] border border-white/10 bg-black/20 p-4">
              <div className="flex flex-col gap-4 lg:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    placeholder="https://example.com/resource.pdf"
                    className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-white outline-none placeholder:text-white/30"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3 font-semibold text-ink transition hover:bg-[#8df5bf] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
                  Start job
                </button>
              </div>
              {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
            </form>
          </div>
          <div className="grid gap-4">
            <SummaryCard label="Recent jobs" value={String(jobs.length)} />
            <SummaryCard label="Completed" value={String(jobs.filter((job) => job.status === "completed").length)} />
            <SummaryCard label="Need review" value={String(jobs.filter((job) => job.status === "failed").length)} />
          </div>
        </div>
      </section>

      <section className="panel rounded-[28px] p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Jobs</h2>
            <p className="mt-1 text-sm text-white/60">Every URL becomes a downloadable asset pipeline with stored outputs.</p>
          </div>
          <Link href="/app/files" className="text-sm text-accent2">
            View stored files
          </Link>
        </div>
        <div className="grid gap-4">
          {jobs.length === 0 ? (
            <p className="rounded-[24px] border border-dashed border-white/10 p-6 text-sm text-white/55">
              No jobs yet. Submit a direct file URL or a regular webpage to start analysis.
            </p>
          ) : (
            jobs.map((job) => <JobCard key={job.id} job={job} />)
          )}
        </div>
      </section>
    </main>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
      <p className="text-xs uppercase tracking-[0.25em] text-white/45">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}
