import { DashboardClient } from "@/components/dashboard-client";
import { listJobsAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function AppDashboardPage() {
  const initialJobs = await listJobsAction();

  return <DashboardClient initialJobs={initialJobs} />;
}
