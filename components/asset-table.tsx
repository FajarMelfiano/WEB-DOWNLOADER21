import type { DiscoveredAssetRow } from "@/lib/types";

export function AssetTable({ assets }: { assets: DiscoveredAssetRow[] }) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10 text-left text-sm">
          <thead className="bg-white/5 text-white/55">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">URL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {assets.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-white/55" colSpan={4}>
                  No assets discovered for this job.
                </td>
              </tr>
            ) : (
              assets.map((asset) => (
                <tr key={asset.id} className="bg-black/10">
                  <td className="px-4 py-4 text-white">{asset.title || "Untitled asset"}</td>
                  <td className="px-4 py-4 text-white/65">{asset.asset_type}</td>
                  <td className="px-4 py-4 text-white/65">{asset.status}</td>
                  <td className="max-w-[320px] px-4 py-4 text-white/45">{asset.asset_url}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
