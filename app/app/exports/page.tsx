import { listExportsAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function ExportsPage() {
  const exportsList = await listExportsAction();

  return (
    <main className="panel rounded-[28px] p-6">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.28em] text-accent2">Exports</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Downloadable datasets</h1>
      </div>
      <div className="space-y-4">
        {exportsList.length === 0 ? (
          <p className="text-sm text-white/60">No exports generated yet.</p>
        ) : (
          exportsList.map((item) => (
            <div key={item.id} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-white">{item.format.toUpperCase()} export</p>
                  <p className="mt-2 text-sm text-white/60">{item.storage_path || "Pending file generation"}</p>
                </div>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-accent2">
                  {item.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
