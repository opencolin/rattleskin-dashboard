import { and, eq, gte, lt } from "drizzle-orm";
import { Plus } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EventCard } from "@/components/events/event-card";
import { EventTimeline } from "@/components/events/event-timeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { eventCohosts, events, rsvps } from "@/lib/db/schema";

export default async function EventsPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }

  const now = new Date();

  const [
    upcomingEvents,
    pastEvents,
    attendingRsvps,
    cohostingRows,
    discoverEvents,
  ] = await Promise.all([
    db.query.events.findMany({
      orderBy: (eventRows, { asc }) => [asc(eventRows.startTime)],
      where: and(
        eq(events.hostId, session.user.id),
        gte(events.startTime, now)
      ),
      with: {
        host: { columns: { id: true, image: true, name: true } },
        rsvps: { columns: { id: true } },
      },
    }),
    db.query.events.findMany({
      orderBy: (eventRows, { desc }) => [desc(eventRows.startTime)],
      where: and(eq(events.hostId, session.user.id), lt(events.startTime, now)),
      with: {
        host: { columns: { id: true, image: true, name: true } },
        rsvps: { columns: { id: true } },
      },
    }),
    db.query.rsvps.findMany({
      where: eq(rsvps.userId, session.user.id),
      with: {
        event: {
          with: {
            host: { columns: { id: true, image: true, name: true } },
            rsvps: { columns: { id: true } },
          },
        },
      },
    }),
    db.query.eventCohosts.findMany({
      where: eq(eventCohosts.userId, session.user.id),
      with: {
        event: {
          with: {
            host: { columns: { id: true, image: true, name: true } },
            rsvps: { columns: { id: true } },
          },
        },
      },
    }),
    db.query.events.findMany({
      limit: 24,
      orderBy: (eventRows, { asc }) => [asc(eventRows.startTime)],
      where: and(eq(events.visibility, "public"), gte(events.startTime, now)),
      with: {
        host: { columns: { id: true, image: true, name: true } },
        rsvps: { columns: { id: true } },
      },
    }),
  ]);

  const cohostingEvents = cohostingRows
    .map((r) => r.event)
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  const cohostEventIds = new Set(cohostingEvents.map((e) => e.id));

  const attendingEvents = attendingRsvps
    .filter(
      (r) =>
        r.event.hostId !== session.user.id && !cohostEventIds.has(r.event.id)
    )
    .map((r) => ({ ...r.event, rsvpStatus: r.status }))
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-3xl tracking-tight">My Meetings</h1>
        <Button asChild>
          <Link href="/dashboard/events/new">
            <Plus className="mr-2 h-4 w-4" />
            Create Meeting
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">
            Upcoming
            <Badge className="ml-1.5 px-1.5 text-xs" variant="secondary">
              {upcomingEvents.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="past">
            Past
            <Badge className="ml-1.5 px-1.5 text-xs" variant="secondary">
              {pastEvents.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="cohosting">
            Co-hosting
            <Badge className="ml-1.5 px-1.5 text-xs" variant="secondary">
              {cohostingEvents.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="attending">
            Attending
            <Badge className="ml-1.5 px-1.5 text-xs" variant="secondary">
              {attendingEvents.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent className="mt-6" value="upcoming">
          <EventTimeline
            emptyAction={
              <Button asChild className="mt-4">
                <Link href="/dashboard/events/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Meeting
                </Link>
              </Button>
            }
            emptyDescription="Create your first meeting to get started."
            emptyTitle="No upcoming meetings"
            events={upcomingEvents}
            href={(e) => `/dashboard/events/${e.id}`}
          />
        </TabsContent>

        <TabsContent className="mt-6" value="past">
          <EventTimeline
            emptyDescription="Meetings you've hosted will appear here."
            emptyTitle="No past meetings"
            events={pastEvents}
            href={(e) => `/dashboard/events/${e.id}`}
          />
        </TabsContent>

        <TabsContent className="mt-6" value="cohosting">
          <EventTimeline
            emptyDescription="Meetings where you're a co-host will appear here."
            emptyTitle="No co-hosted meetings"
            events={cohostingEvents}
            href={(e) => `/dashboard/events/${e.id}`}
          />
        </TabsContent>

        <TabsContent className="mt-6" value="attending">
          <EventTimeline
            emptyDescription="Meetings you've RSVP'd to will appear here."
            emptyTitle="No meetings attended"
            events={attendingEvents}
            href={(e) => (e.slug ? `/e/${e.slug}` : `/events/${e.id}`)}
          />
        </TabsContent>
      </Tabs>

      <div className="pt-4">
        <div aria-hidden="true" className="rattle-divider mb-6">
          ◇─◈─◇
        </div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-normal font-serif text-2xl text-foreground">
              Discover Meetings
            </h2>
            <p className="text-muted-foreground text-sm">
              Upcoming public Rattle R&amp;D meetings and Proof Jams.
            </p>
          </div>
          <Badge variant="secondary">{discoverEvents.length}</Badge>
        </div>

        {discoverEvents.length === 0 ? (
          <p className="rounded-lg border border-border bg-card p-6 text-center text-muted-foreground text-sm">
            No public meetings scheduled yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {discoverEvents.map((ev) => (
              <EventCard event={ev} key={ev.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
