import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ReposView } from "@/components/rattle/repos-view";
import { getSession } from "@/lib/auth";
import { fetchRattleOverview } from "@/lib/rattleskin";

export default async function DashboardReposPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }
  const overview = await fetchRattleOverview();
  return <ReposView initialRepos={overview?.repos ?? []} />;
}
