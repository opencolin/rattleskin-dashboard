import { db } from "../lib/db";
import { events, user } from "../lib/db/schema";

const HOST_ID = "rattleskin-host";

const EVENT_DATA = {
  capacity: 60,
  description:
    "A hands-on evening at ACCELR8 Hacker House in Alamo Square, San Francisco (+ livestream) dissecting Rattle's MIR logic, AnTT's cubical tactics, and the verified AVX-512 zlib demo — followed by a live 60-minute Proof Jam where attendees pair with agents to close real AnTT goals.",
  endTime: new Date("2026-12-22T04:45:00Z"),
  hostId: HOST_ID,
  location: "ACCELR8 Hacker House, Alamo Square, San Francisco",
  locationDetails:
    "Alamo Square, San Francisco · Exact door code & livestream link shared upon RSVP.",
  richDescription:
    "<p><strong>A single byte is deadly. Prove yours with Rattle.</strong></p><p>A hands-on evening at the <strong>ACCELR8 Hacker House in Alamo Square, San Francisco</strong> (+ livestream) dissecting Rattle&apos;s MIR logic, AnTT&apos;s cubical tactics, and the verified AVX-512 zlib demo — followed by a live 60-minute Proof Jam where attendees pair with agents to close real AnTT goals.</p><h3>Agenda</h3><ul><li><strong>18:00</strong> — Doors, pizza, and pre-bootstrapped Rattle cloud sandboxes</li><li><strong>18:30</strong> — Architecture walkthrough: Rattle MIR &rarr; AnTT &rarr; x86-model</li><li><strong>19:15</strong> — Lightning talks: <code>proofloop</code>, parser spec bugs, and OSS ports</li><li><strong>19:45</strong> — Live Proof Jam: verify a tiny parser or SIMD kernel in 60 min</li></ul>",
  slug: "rattle-rd-01",
  startTime: new Date("2026-12-22T02:00:00Z"),
  timezone: "America/Los_Angeles",
  title: "Rattle Research & Development Meeting",
  type: "hybrid" as const,
  visibility: "public" as const,
};

async function seed() {
  await db
    .insert(user)
    .values({
      bio: "Independent community hub for Anthropic's Rattle language (rattle.skin).",
      email: "host@rattle.skin",
      emailVerified: true,
      id: HOST_ID,
      name: "Rattleskin Community",
    })
    .onConflictDoNothing();

  await db
    .insert(events)
    .values(EVENT_DATA)
    .onConflictDoUpdate({
      set: {
        description: EVENT_DATA.description,
        endTime: EVENT_DATA.endTime,
        location: EVENT_DATA.location,
        locationDetails: EVENT_DATA.locationDetails,
        richDescription: EVENT_DATA.richDescription,
        startTime: EVENT_DATA.startTime,
        title: EVENT_DATA.title,
      },
      target: events.slug,
    });

  console.log(
    "Synced Rattle Research & Development Meeting (/e/rattle-rd-01)."
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(0);
  });
