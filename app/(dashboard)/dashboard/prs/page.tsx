import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { QueueView } from "@/components/rattle/queue-view";
import { getSession } from "@/lib/auth";
import { fetchRattleItems } from "@/lib/rattleskin";

export default async function DashboardPrsPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }
  const items = await fetchRattleItems("pr");
  return (
    <QueueView
      initialItems={items}
      kind="pr"
      subtitle="Open pull requests across all watched Rattle repositories — click any row to read the full description inline."
      title="Pull Requests"
    />
  );
}
