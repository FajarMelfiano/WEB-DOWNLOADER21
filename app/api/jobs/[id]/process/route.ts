import { NextRequest, NextResponse } from "next/server";

import { analyzeUrl, downloadAsset, filterSupportedAssets } from "@/lib/downloader";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ensureWorkspaceForUser, requireCurrentUser } from "@/lib/workspace";

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const user = await requireCurrentUser(supabase);
    const workspaceId = await ensureWorkspaceForUser(user, supabase);

    const { data: job } = await supabase
      .from("download_jobs")
      .select("*")
      .eq("id", id)
      .eq("workspace_id", workspaceId)
      .single();

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    await supabase
      .from("download_jobs")
      .update({ status: "analyzing", progress: 15, error_message: null })
      .eq("id", id);

    const analysis = await analyzeUrl(job.source_url);
    const supportedAssets = filterSupportedAssets(analysis.assets);

    await supabase.from("download_jobs").update({
      source_kind: analysis.sourceKind,
      title: analysis.title,
      summary: analysis.summary,
      status: "downloading",
      progress: supportedAssets.length > 0 ? 40 : 100
    }).eq("id", id);

    if (supportedAssets.length > 0) {
      await supabase.from("discovered_assets").insert(
        supportedAssets.map((asset) => ({
          job_id: id,
          asset_url: asset.assetUrl,
          asset_type: asset.assetType,
          mime_type: asset.mimeType,
          title: asset.title,
          status: "discovered",
          metadata: asset.metadata
        }))
      );
    }

    const { data: insertedAssets } = await supabase
      .from("discovered_assets")
      .select("id, asset_url")
      .eq("job_id", id)
      .order("created_at", { ascending: true });

    for (const [index, asset] of (insertedAssets || []).entries()) {
      const downloaded = await downloadAsset({ url: asset.asset_url });
      const storagePath = `${workspaceId}/${id}/${asset.id}-${downloaded.fileName}`;

      const upload = await supabase.storage.from("downloads").upload(storagePath, downloaded.body, {
        contentType: downloaded.mimeType || undefined,
        upsert: true
      });

      if (upload.error) {
        await supabase.from("discovered_assets").update({ status: "failed" }).eq("id", asset.id);
        continue;
      }

      await supabase.from("discovered_assets").update({ status: "downloaded" }).eq("id", asset.id);
      await supabase.from("stored_files").insert({
        job_id: id,
        asset_id: asset.id,
        bucket_name: "downloads",
        storage_path: storagePath,
        file_name: downloaded.fileName,
        mime_type: downloaded.mimeType,
        size_bytes: downloaded.sizeBytes
      });

      const progress = Math.min(95, 40 + Math.round(((index + 1) / insertedAssets!.length) * 55));
      await supabase.from("download_jobs").update({ progress }).eq("id", id);
    }

    await supabase.from("download_jobs").update({
      status: "completed",
      progress: 100
    }).eq("id", id);

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { id } = await params;
    try {
      const supabase = await createServerSupabaseClient();
      await supabase.from("download_jobs").update({
        status: "failed",
        error_message: error instanceof Error ? error.message : "Processing failed."
      }).eq("id", id);
    } catch {}

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Processing failed." },
      { status: 500 }
    );
  }
}
