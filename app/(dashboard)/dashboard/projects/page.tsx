import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ProjectsView } from "@/components/rattle/projects-view";
import { getSession } from "@/lib/auth";
import { fetchRattleOverview } from "@/lib/rattleskin";

export default async function DashboardProjectsPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }
  const overview = await fetchRattleOverview();
  return <ProjectsView initialProjects={overview?.projects ?? null} />;
}
