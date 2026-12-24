import { format } from "date-fns";
import { and, count, desc, eq, gte, inArray, or } from "drizzle-orm";
import {
  Calendar,
  CalendarCheck,
  CircleDot,
  Clock,
  FolderGit2,
  GitPullRequest,
  Newspaper,
  ShieldCheck,
  Ticket,
  UserCheck,
  Users,
} from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DigestSubscription } from "@/components/rattle/digest-subscription";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { eventCohosts, events, rsvps } from "@/lib/db/schema";
import {
  fetchRattleContributors,
  fetchRattleOverview,
  RATTLESKIN_URL,
} from "@/lib/rattleskin";

async function fetchDigestCount(): Promise<number | null> {
  try {
    const res = await fetch(`${RATTLESKIN_URL}/api/digest/history`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as { history?: unknown[] };
    return Array.isArray(data.history) ? data.history.length : null;
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }

  const now = new Date();
  const managedRsvps = or(
    inArray(
      rsvps.eventId,
      db
        .select({ id: events.id })
        .from(events)
        .where(eq(events.hostId, session.user.id))
    ),
    inArray(
      rsvps.eventId,
      db
        .select({ id: eventCohosts.eventId })
        .from(eventCohosts)
        .where(eq(eventCohosts.userId, session.user.id))
    )
  );

  const [
    allEvents,
    upcomingEvents,
    pendingRsvps,
    rsvpTotals,
    cohostingRows,
    overview,
    leaderboard,
    digestCount,
  ] = await Promise.all([
    db.query.events.findMany({
      columns: { id: true },
      where: eq(events.hostId, session.user.id),
    }),
    db.query.events.findMany({
      limit: 5,
      orderBy: [desc(events.startTime)],
      where: and(
        eq(events.hostId, session.user.id),
        gte(events.startTime, now)
      ),
    }),
    db.query.rsvps.findMany({
      limit: 5,
      orderBy: [desc(rsvps.createdAt)],
      where: and(managedRsvps, eq(rsvps.status, "pending")),
      with: {
        event: { columns: { title: true } },
        user: { columns: { name: true } },
      },
    }),
    db
      .select({ status: rsvps.status, total: count() })
      .from(rsvps)
      .where(managedRsvps)
      .groupBy(rsvps.status),
    db.query.eventCohosts.findMany({
      where: eq(eventCohosts.userId, session.user.id),
      with: { event: true },
    }),
    fetchRattleOverview(),
    fetchRattleContributors(),
    fetchDigestCount(),
  ]);

  const cohostingEvents = cohostingRows.map((r) => r.event);
  const upcomingCohosted = cohostingEvents.filter(
    (e) => new Date(e.startTime) >= now
  );

  // Merge hosted + cohosted upcoming, sort by start time, take 5
  const allUpcoming = [
    ...upcomingEvents.map((e) => ({ ...e, isCohost: false })),
    ...upcomingCohosted.map((e) => ({ ...e, isCohost: true })),
  ]
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    )
    .slice(0, 5);

  const stats = [
    {
      description: "Meetings you host or co-host",
      icon: Calendar,
      title: "Total Meetings",
      value: allEvents.length + cohostingEvents.length,
    },
    {
      description: "Meetings happening soon",
      icon: Clock,
      title: "Upcoming",
      value: upcomingEvents.length + upcomingCohosted.length,
    },
    {
      description: "All RSVPs to meetings you host or co-host",
      icon: Ticket,
      title: "Registrations",
      value: rsvpTotals.reduce((sum, row) => sum + row.total, 0),
    },
    {
      description: "Approved RSVPs to those meetings",
      icon: UserCheck,
      title: "Attendees",
      value: rsvpTotals.find((row) => row.status === "approved")?.total ?? 0,
    },
    {
      description: "Awaiting your approval",
      icon: CalendarCheck,
      title: "Pending RSVPs",
      value: rsvpTotals.find((row) => row.status === "pending")?.total ?? 0,
    },
  ];

  const rattleMetrics = [
    {
      description: "Open PRs across watched repos",
      href: "/dashboard/prs",
      icon: GitPullRequest,
      title: "Pull Requests",
      value: overview?.counts.openPrs,
    },
    {
      description: "Open issues for review",
      href: "/dashboard/issues",
      icon: CircleDot,
      title: "Issues",
      value: overview?.counts.openIssues,
    },
    {
      description: "Community projects and watched repositories",
      href: "/dashboard/projects",
      icon: FolderGit2,
      title: "Projects & Repos",
      value: overview?.counts.projects,
    },
    {
      description: "GitHub activity and project credits",
      href: "/dashboard/contributors",
      icon: Users,
      title: "Contributors",
      value: leaderboard?.contributors.length,
    },
    {
      description: "Archived daily rollups",
      href: "/dashboard/digest",
      icon: Newspaper,
      title: "Daily Digest",
      value: digestCount,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold text-3xl tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {session.user.name || session.user.email.split("@")[0]}!
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="font-medium text-sm">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="font-bold text-2xl">
                {stat.value.toLocaleString("en")}
              </div>
              <p className="text-muted-foreground text-xs">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {rattleMetrics.map((metric) => (
          <Link className="block" href={metric.href} key={metric.title}>
            <Card className="h-full transition-colors hover:border-primary/60">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="font-medium text-sm">
                  {metric.title}
                </CardTitle>
                <metric.icon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="font-bold font-mono text-2xl">
                  {metric.value?.toLocaleString("en") ?? "—"}
                </div>
                <p className="text-muted-foreground text-xs">
                  {metric.description}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <DigestSubscription email={session.user.email} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            {allUpcoming.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No upcoming meetings.{" "}
                <Link
                  className="text-primary hover:underline"
                  href="/dashboard/events/new"
                >
                  Create one
                </Link>
              </p>
            ) : (
              <div className="space-y-3">
                {allUpcoming.map((event) => (
                  <Link
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
                    href={`/dashboard/events/${event.id}`}
                    key={event.id}
                  >
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-muted-foreground text-xs">
                          {format(
                            new Date(event.startTime),
                            "MMM d 'at' h:mm a"
                          )}
                        </p>
                      </div>
                    </div>
                    {event.isCohost ? (
                      <Badge className="shrink-0" variant="outline">
                        <ShieldCheck className="mr-1 h-3 w-3" />
                        Co-host
                      </Badge>
                    ) : null}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            {pendingRsvps.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No pending RSVPs to approve.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingRsvps.map((rsvp) => (
                  <div
                    className="flex items-center justify-between text-sm"
                    key={rsvp.id}
                  >
                    <div>
                      <p className="font-medium">{rsvp.user.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {rsvp.event.title}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
