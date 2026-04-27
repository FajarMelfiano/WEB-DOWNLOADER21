import { listStoredFilesAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function FilesPage() {
  const files = await listStoredFilesAction();

  return (
    <main className="panel rounded-[28px] p-6">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.28em] text-accent2">Stored files</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Workspace Downloads</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {files.length === 0 ? (
          <p className="text-sm text-white/60">No files have been downloaded yet.</p>
        ) : (
          files.map((file) => (
            <div key={file.id} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <p className="text-lg font-semibold text-white">{file.file_name}</p>
              <p className="mt-2 text-sm text-white/60">{file.mime_type || "Unknown content type"}</p>
              <p className="mt-3 break-all text-xs text-white/45">{file.storage_path}</p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
