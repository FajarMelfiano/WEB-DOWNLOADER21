import FirecrawlApp from "@mendable/firecrawl-js";

import { normalizeUrl, slugifyFileName } from "@/lib/utils";

const DIRECT_FILE_EXTENSIONS = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".png", ".jpg", ".jpeg", ".webp"];
const ALLOWED_MIME_PREFIXES = ["image/", "application/pdf"];
const ALLOWED_APPLICATION_TYPES = [
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
];

export type AnalyzedAsset = {
  assetUrl: string;
  assetType: "document" | "image";
  mimeType: string | null;
  title: string | null;
  metadata: Record<string, string | number | boolean | null>;
};

export type JobAnalysis =
  | {
      sourceKind: "direct_file";
      title: string | null;
      summary: string;
      assets: AnalyzedAsset[];
    }
  | {
      sourceKind: "web_page";
      title: string | null;
      summary: string;
      assets: AnalyzedAsset[];
    };

export async function analyzeUrl(url: string): Promise<JobAnalysis> {
  const normalizedUrl = normalizeUrl(url);

  if (looksLikeDirectFile(normalizedUrl)) {
    return analyzeDirectFile(normalizedUrl);
  }

  return analyzePage(normalizedUrl);
}

async function analyzeDirectFile(url: string): Promise<JobAnalysis> {
  const response = await fetch(url, {
    method: "HEAD",
    redirect: "follow",
    cache: "no-store"
  });

  const contentType = response.headers.get("content-type");

  return {
    sourceKind: "direct_file",
    title: fileNameFromUrl(url),
    summary: "Direct file URL detected and queued for download.",
    assets: [
      {
        assetUrl: url,
        assetType: classifyAssetType(contentType, url),
        mimeType: contentType,
        title: fileNameFromUrl(url),
        metadata: {
          size: Number(response.headers.get("content-length") || 0),
          direct: true
        }
      }
    ]
  };
}

async function analyzePage(url: string): Promise<JobAnalysis> {
  const firecrawlKey = process.env.FIRECRAWL_API_KEY;

  if (firecrawlKey) {
    try {
      const firecrawl = new FirecrawlApp({ apiKey: firecrawlKey });
      const [mapResult, scrapeResult] = await Promise.all([
        firecrawl.mapUrl(url),
        firecrawl.scrapeUrl(url, { formats: ["markdown"] })
      ]);

      const assetUrls = extractAssetUrls([url, ...((("links" in mapResult ? mapResult.links : []) as string[] | undefined) || [])]);
      const assets = assetUrls.map((assetUrl) => ({
        assetUrl,
        assetType: classifyAssetType(null, assetUrl),
        mimeType: null,
        title: fileNameFromUrl(assetUrl),
        metadata: {
          discoveredBy: "firecrawl"
        }
      }));

      return {
        sourceKind: "web_page",
        title: ("metadata" in scrapeResult ? scrapeResult.metadata?.title : null) || hostnameFromUrl(url),
        summary: buildSummary(("markdown" in scrapeResult ? scrapeResult.markdown : "") || "", assets.length),
        assets
      };
    } catch {
      return analyzePageFallback(url);
    }
  }

  return analyzePageFallback(url);
}

async function analyzePageFallback(url: string): Promise<JobAnalysis> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "NexuraDownloader/1.0"
    },
    cache: "no-store"
  });

  const html = await response.text();
  const discovered = Array.from(html.matchAll(/https?:\/\/[^\s"'<>]+/g))
    .map((match) => match[0])
    .filter((entry) => looksLikeDirectFile(entry));
  const deduped = Array.from(new Set(discovered)).slice(0, 20);

  return {
    sourceKind: "web_page",
    title: hostnameFromUrl(url),
    summary: `Fallback parser found ${deduped.length} downloadable assets from the page HTML.`,
    assets: deduped.map((assetUrl) => ({
      assetUrl,
      assetType: classifyAssetType(null, assetUrl),
      mimeType: null,
      title: fileNameFromUrl(assetUrl),
      metadata: {
        discoveredBy: "html-fallback"
      }
    }))
  };
}

export async function downloadAsset(input: { url: string }) {
  const response = await fetch(input.url, {
    redirect: "follow",
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Failed to download asset: ${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const fileName = fileNameFromUrl(input.url);

  return {
    body: Buffer.from(arrayBuffer),
    fileName: slugifyFileName(fileName || "download.bin"),
    mimeType: response.headers.get("content-type"),
    sizeBytes: Number(response.headers.get("content-length") || arrayBuffer.byteLength)
  };
}

export function filterSupportedAssets(assets: AnalyzedAsset[]) {
  return assets.filter((asset) => {
    if (asset.mimeType) {
      return isAllowedMime(asset.mimeType);
    }

    return looksLikeDirectFile(asset.assetUrl);
  });
}

function looksLikeDirectFile(url: string) {
  return DIRECT_FILE_EXTENSIONS.some((extension) => url.toLowerCase().includes(extension));
}

function classifyAssetType(mimeType: string | null, url: string): "document" | "image" {
  if ((mimeType || "").startsWith("image/")) {
    return "image";
  }

  const lower = url.toLowerCase();
  if ([".png", ".jpg", ".jpeg", ".webp"].some((extension) => lower.includes(extension))) {
    return "image";
  }

  return "document";
}

function fileNameFromUrl(url: string) {
  try {
    const { pathname } = new URL(url);
    return pathname.split("/").filter(Boolean).pop() || "download";
  } catch {
    return "download";
  }
}

function hostnameFromUrl(url: string) {
  return new URL(url).hostname;
}

function isAllowedMime(value: string) {
  return ALLOWED_MIME_PREFIXES.some((prefix) => value.startsWith(prefix)) || ALLOWED_APPLICATION_TYPES.includes(value);
}

function extractAssetUrls(urls: string[]) {
  return Array.from(new Set(urls.filter((entry) => looksLikeDirectFile(entry)))).slice(0, 20);
}

function buildSummary(markdown: string, assetCount: number) {
  const plainText = markdown.replace(/\s+/g, " ").trim();
  const preview = plainText.slice(0, 180);
  return assetCount > 0
    ? `${assetCount} asset(s) detected. ${preview}`
    : `No direct document/image assets found. ${preview}`;
}
