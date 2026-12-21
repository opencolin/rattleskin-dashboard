import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { QueueView } from "@/components/rattle/queue-view";
import { getSession } from "@/lib/auth";
import { fetchRattleItems } from "@/lib/rattleskin";

export default async function DashboardIssuesPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }
  const items = await fetchRattleItems("issue");
  return (
    <QueueView
      initialItems={items}
      kind="issue"
      subtitle="Open issues up for review and discussion across watched Rattle repositories."
      title="Issues"
    />
  );
}
