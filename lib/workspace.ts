import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export async function requireCurrentUser(supabase?: SupabaseClient) {
  const client = supabase ?? (await createServerSupabaseClient());
  const {
    data: { user }
  } = await client.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

export async function ensureWorkspaceForUser(user: User, supabase?: SupabaseClient) {
  const client = supabase ?? (await createServerSupabaseClient());
  const profileId = user.id;
  const email = user.email;

  await client.from("profiles").upsert({
    id: profileId,
    email: email || null
  });

  const { data: existingMember } = await client
    .from("workspace_members")
    .select("workspace_id")
    .eq("profile_id", profileId)
    .limit(1)
    .maybeSingle();

  if (existingMember?.workspace_id) {
    return existingMember.workspace_id as string;
  }

  const workspaceName = email ? `${email.split("@")[0]}'s workspace` : "Default workspace";

  const { data: workspace, error: workspaceError } = await client
    .from("workspaces")
    .insert({ name: workspaceName, owner_profile_id: profileId })
    .select("id")
    .single();

  if (workspaceError || !workspace) {
    throw new Error(workspaceError?.message || "Failed to create workspace.");
  }

  await client.from("workspace_members").insert({
    workspace_id: workspace.id,
    profile_id: profileId,
    role: "owner"
  });

  return workspace.id as string;
}
