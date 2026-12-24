import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ContributorsView } from "@/components/rattle/contributors-view";
import { getSession } from "@/lib/auth";
import { fetchRattleContributors } from "@/lib/rattleskin";

export default async function DashboardContributorsPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }

  return <ContributorsView leaderboard={await fetchRattleContributors()} />;
}
