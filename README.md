# Nexura Downloader

Functional web downloader built with Next.js, Firecrawl, and Supabase.

## Stack

- Next.js App Router
- Supabase Auth, Postgres, Storage, Realtime
- Firecrawl for page analysis
- Tailwind CSS for UI

## Features

- Email/password login via Supabase Auth
- Single URL download jobs
- Direct file detection for documents and images
- Web page analysis with Firecrawl and HTML fallback parsing
- Downloaded asset persistence into Supabase Storage
- Export JSON, CSV, and Markdown datasets
- Realtime dashboard refresh through Supabase Realtime table updates

## Environment

Copy `.env.example` to `.env.local` and fill:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
FIRECRAWL_API_KEY=
```

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Apply the SQL schema in `supabase/migrations/202604130700_init_downloader.sql` to your Supabase project.

3. Enable Realtime for the `download_jobs` table from Supabase Dashboard if not already enabled.

4. Run the app:

```bash
npm run dev
```

## Notes

- The app uses the authenticated user session for job processing and Storage uploads.
- Jobs are created from the UI, then processed through an internal API route.
- Firecrawl is optional at runtime. If `FIRECRAWL_API_KEY` is absent, the app falls back to simple HTML asset discovery.
