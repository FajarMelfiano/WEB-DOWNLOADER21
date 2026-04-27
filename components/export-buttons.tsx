"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";

const formats = ["json", "csv", "markdown"] as const;

export function ExportButtons({ jobId }: { jobId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  async function createExport(format: (typeof formats)[number]) {
    setPending(format);

    await fetch(`/api/jobs/${jobId}/export`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ format })
    });

    setPending(null);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      {formats.map((format) => (
        <button
          key={format}
          type="button"
          onClick={() => createExport(format)}
          disabled={pending !== null}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending === format ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
          {format.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
