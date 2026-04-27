import Link from "next/link";
import { ArrowRight, Database, Download, Search } from "lucide-react";

const highlights = [
  {
    title: "Analyze a URL",
    description: "Detect direct files, scrape a page, and extract the most relevant assets."
  },
  {
    title: "Store and track",
    description: "Persist download jobs, asset metadata, and exported datasets in Supabase."
  },
  {
    title: "Export clean results",
    description: "Review discovered assets in a data grid and export JSON, CSV, or Markdown."
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen py-8">
      <div className="shell flex min-h-[calc(100vh-4rem)] flex-col justify-between">
        <div className="panel overflow-hidden rounded-[32px] shadow-glow">
          <div className="grid gap-10 p-8 lg:grid-cols-[1.3fr_.7fr] lg:p-12">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">
                <Download className="h-4 w-4 text-accent" />
                Downloader dashboard for files, documents, and images
              </div>
              <div className="space-y-5">
                <p className="text-sm uppercase tracking-[0.3em] text-accent2">Nexura Downloader</p>
                <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white md:text-6xl">
                  Turn a single URL into stored files, structured asset data, and export-ready tables.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-white/70 md:text-lg">
                  Built for workspace-based download jobs. Analyze pages with Firecrawl, store outputs in
                  Supabase, and review progress inside one operational dashboard.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-ink transition hover:bg-[#8df5bf]"
                >
                  Open Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/app"
                  className="inline-flex items-center justify-center rounded-full border border-white/15 px-6 py-3 text-white/80 transition hover:bg-white/5"
                >
                  Preview App Shell
                </Link>
              </div>
            </div>
            <div className="grid gap-4">
              {highlights.map((item, index) => (
                <div key={item.title} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-black/30 text-accent">
                    {index === 0 ? <Search className="h-5 w-5" /> : index === 1 ? <Database className="h-5 w-5" /> : <Download className="h-5 w-5" />}
                  </div>
                  <h2 className="mb-2 text-lg font-semibold text-white">{item.title}</h2>
                  <p className="text-sm leading-6 text-white/65">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
