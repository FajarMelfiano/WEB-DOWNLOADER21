export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function isSupabaseAdminConfigured() {
  return isSupabaseConfigured();
}

export function isFirecrawlConfigured() {
  return Boolean(process.env.FIRECRAWL_API_KEY);
}
