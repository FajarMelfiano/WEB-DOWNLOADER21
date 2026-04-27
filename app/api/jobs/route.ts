import { NextRequest, NextResponse } from "next/server";

import { createJobSchema } from "@/lib/api";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizeUrl } from "@/lib/utils";
import { ensureWorkspaceForUser, requireCurrentUser } from "@/lib/workspace";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const user = await requireCurrentUser(supabase);
    const payload = createJobSchema.parse(await request.json());
    const workspaceId = await ensureWorkspaceForUser(user, supabase);
    const normalizedUrl = normalizeUrl(payload.url);

    const { data, error } = await supabase
      .from("download_jobs")
      .insert({
        workspace_id: workspaceId,
        profile_id: user.id,
        source_url: normalizedUrl,
        source_kind: normalizedUrl.match(/\.(pdf|docx?|xlsx?|png|jpe?g|webp)(\?|$)/i) ? "direct_file" : "web_page",
        status: "queued",
        progress: 0
      })
      .select("id")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to create job.");
    }

    return NextResponse.json({ jobId: data.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid request." },
      { status: 400 }
    );
  }
}
