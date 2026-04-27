import Link from "next/link";
import { notFound } from "next/navigation";

import { AssetTable } from "@/components/asset-table";
import { ExportButtons } from "@/components/export-buttons";
import { getJobDetailAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getJobDetailAction(id);

  if (!detail.job) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <div className="panel rounded-[28px] p-6">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.28em] text-accent2">Job Detail</p>
            <h1 className="text-3xl font-semibold text-white">{detail.job.title || detail.job.source_url}</h1>
            <p className="text-sm text-white/65">{detail.job.source_url}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/app"
              className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:bg-white/5"
            >
              Back to dashboard
            </Link>
            <ExportButtons jobId={detail.job.id} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <Stat label="Status" value={detail.job.status} />
          <Stat label="Progress" value={`${detail.job.progress}%`} />
          <Stat label="Assets" value={`${detail.assets.length}`} />
          <Stat label="Downloads" value={`${detail.files.length}`} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]">
        <div className="panel rounded-[28px] p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-white">Discovered Assets</h2>
            <p className="mt-1 text-sm text-white/60">Filtered asset candidates and downloaded file records.</p>
          </div>
          <AssetTable assets={detail.assets} />
        </div>
        <aside className="space-y-6">
          <div className="panel rounded-[28px] p-6">
            <h2 className="mb-3 text-lg font-semibold text-white">Page Analysis</h2>
            <p className="text-sm leading-6 text-white/65">
              {detail.job.summary ||
                "This job has not generated a page summary yet. Once processed, metadata and extracted signals appear here."}
            </p>
          </div>
          <div className="panel rounded-[28px] p-6">
            <h2 className="mb-3 text-lg font-semibold text-white">Stored Files</h2>
            <div className="space-y-3">
              {detail.files.length === 0 ? (
                <p className="text-sm text-white/55">No files stored yet.</p>
              ) : (
                detail.files.map((file) => (
                  <div key={file.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/75">
                    <p className="font-medium text-white">{file.file_name}</p>
                    <p className="mt-1 break-all text-white/50">{file.storage_path}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.22em] text-white/45">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}
