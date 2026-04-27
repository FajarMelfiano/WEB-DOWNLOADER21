import { cache } from "react";

import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { DiscoveredAssetRow, DownloadJobRow, ExportRow, StoredFileRow } from "@/lib/types";

export const listJobsAction = cache(async (): Promise<DownloadJobRow[]> => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("download_jobs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  return (data as DownloadJobRow[] | null) ?? [];
});

export async function getJobDetailAction(id: string): Promise<{
  job: DownloadJobRow | null;
  assets: DiscoveredAssetRow[];
  files: StoredFileRow[];
}> {
  if (!isSupabaseConfigured()) {
    return { job: null, assets: [], files: [] };
  }

  const supabase = await createServerSupabaseClient();
  const [{ data: job }, { data: assets }, { data: files }] = await Promise.all([
    supabase.from("download_jobs").select("*").eq("id", id).maybeSingle(),
    supabase.from("discovered_assets").select("*").eq("job_id", id).order("created_at", { ascending: false }),
    supabase.from("stored_files").select("*").eq("job_id", id).order("created_at", { ascending: false })
  ]);

  return {
    job: (job as DownloadJobRow | null) ?? null,
    assets: (assets as DiscoveredAssetRow[] | null) ?? [],
    files: (files as StoredFileRow[] | null) ?? []
  };
}

export async function listStoredFilesAction(): Promise<StoredFileRow[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("stored_files").select("*").order("created_at", { ascending: false }).limit(50);
  return (data as StoredFileRow[] | null) ?? [];
}

export async function listExportsAction(): Promise<ExportRow[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("exports").select("*").order("created_at", { ascending: false }).limit(50);
  return (data as ExportRow[] | null) ?? [];
}
