export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface DownloadJobRow {
  id: string;
  workspace_id: string;
  profile_id: string;
  source_url: string;
  source_kind: "direct_file" | "web_page";
  status: "queued" | "analyzing" | "downloading" | "completed" | "failed" | "cancelled";
  progress: number;
  title: string | null;
  summary: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface DiscoveredAssetRow {
  id: string;
  job_id: string;
  asset_url: string;
  asset_type: string;
  mime_type: string | null;
  title: string | null;
  status: string;
  metadata: Json;
  created_at: string;
}

export interface StoredFileRow {
  id: string;
  job_id: string;
  asset_id: string | null;
  bucket_name: string;
  storage_path: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
  created_at: string;
}

export interface ExportRow {
  id: string;
  job_id: string;
  format: "json" | "csv" | "markdown";
  status: "pending" | "completed" | "failed";
  storage_path: string | null;
  created_at: string;
}
