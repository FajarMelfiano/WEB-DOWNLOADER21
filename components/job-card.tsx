import Link from "next/link";

import type { DownloadJobRow } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

export function JobCard({ job }: { job: DownloadJobRow }) {
  return (
    <Link
      href={`/app/jobs/${job.id}`}
      className="rounded-[24px] border border-white/10 bg-white/5 p-5 transition hover:border-accent2/30 hover:bg-white/[0.07]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <p className="text-lg font-semibold text-white">{job.title || job.source_url}</p>
          <p className="break-all text-sm text-white/55">{job.source_url}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Badge>{job.status}</Badge>
          <Badge>{job.progress}%</Badge>
          <Badge>{formatRelativeTime(job.created_at)}</Badge>
        </div>
      </div>
      {job.summary ? <p className="mt-4 text-sm leading-6 text-white/60">{job.summary}</p> : null}
    </Link>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-white/70">{children}</span>;
}
