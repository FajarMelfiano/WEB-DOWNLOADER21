import { NextRequest, NextResponse } from "next/server";

import { exportSchema } from "@/lib/api";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ensureWorkspaceForUser, requireCurrentUser } from "@/lib/workspace";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { format } = exportSchema.parse(await request.json());
    const supabase = await createServerSupabaseClient();
    const user = await requireCurrentUser(supabase);
    const workspaceId = await ensureWorkspaceForUser(user, supabase);

    const [{ data: job }, { data: assets }] = await Promise.all([
      supabase.from("download_jobs").select("*").eq("id", id).eq("workspace_id", workspaceId).single(),
      supabase.from("discovered_assets").select("*").eq("job_id", id).order("created_at", { ascending: true })
    ]);

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    const rendered = renderExport(format, job, assets || []);
    const storagePath = `${workspaceId}/${id}/export.${extensionForFormat(format)}`;

    await supabase.from("exports").insert({
      job_id: id,
      format,
      status: "pending"
    });

    const upload = await supabase.storage.from("exports").upload(storagePath, Buffer.from(rendered, "utf8"), {
      contentType: mimeTypeForFormat(format),
      upsert: true
    });

    if (upload.error) {
      throw new Error(upload.error.message);
    }

    await supabase
      .from("exports")
      .update({ status: "completed", storage_path: storagePath })
      .eq("job_id", id)
      .eq("format", format)
      .order("created_at", { ascending: false })
      .limit(1);

    return NextResponse.json({ ok: true, storagePath });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to export." },
      { status: 400 }
    );
  }
}

function renderExport(format: "json" | "csv" | "markdown", job: Record<string, unknown>, assets: Record<string, unknown>[]) {
  if (format === "json") {
    return JSON.stringify({ job, assets }, null, 2);
  }

  if (format === "csv") {
    const headers = ["asset_url", "asset_type", "mime_type", "title", "status"];
    const rows = assets.map((asset) => headers.map((header) => escapeCsv(String(asset[header] ?? ""))).join(","));
    return [headers.join(","), ...rows].join("\n");
  }

  const lines = [
    `# Export for ${String(job.title || job.source_url || "job")}`,
    "",
    `- Status: ${String(job.status)}`,
    `- Source URL: ${String(job.source_url)}`,
    "",
    "## Assets",
    "",
    ...assets.map((asset) => `- ${String(asset.title || asset.asset_url)} (${String(asset.asset_type)})`)
  ];
  return lines.join("\n");
}

function extensionForFormat(format: "json" | "csv" | "markdown") {
  if (format === "markdown") {
    return "md";
  }

  return format;
}

function mimeTypeForFormat(format: "json" | "csv" | "markdown") {
  if (format === "json") return "application/json";
  if (format === "csv") return "text/csv";
  return "text/markdown";
}

function escapeCsv(value: string) {
  const escaped = value.replaceAll('"', '""');
  return `"${escaped}"`;
}
