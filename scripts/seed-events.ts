import { db } from "../lib/db";
import { events, user } from "../lib/db/schema";

const HOST_ID = "rattleskin-host";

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
    .values({
      capacity: 60,
      description:
        "Hands-on Rattle Research & Development Meeting at the ACCELR8 Hacker House in Alamo Square, San Francisco (+ livestream). We'll walk through Rattle's MIR-to-x86-64 verification pipeline, write live AnTT contracts & proofs, review active community repos & PRs on rattle.skin, and pair on real verified systems projects.",
      endTime: new Date("2026-12-22T04:30:00Z"),
      hostId: HOST_ID,
      location: "ACCELR8 Hacker House, Alamo Square, San Francisco",
      locationDetails:
        "Alamo Square, San Francisco · Exact door code & livestream link shared upon RSVP.",
      richDescription:
        "<p><strong>A single byte is deadly. Prove yours with Rattle.</strong></p><p>Join us tomorrow night at the <strong>ACCELR8 Hacker House in Alamo Square, San Francisco</strong> (with livestream) for the first <strong>Rattle Research &amp; Development Meeting</strong>.</p><ul><li><strong>6:30 PM</strong> — Doors open, pre-bootstrapped Rattle/AnTT cloud sandboxes handed out</li><li><strong>6:50 PM</strong> — Technical walkthrough: Rattle MIR semantics, AnTT contracts, and the verified x86-64 backend</li><li><strong>7:20 PM</strong> — Open R&amp;D Proof Jam: writing specs, debugging AnTT goals, and reviewing active PRs on rattle.skin</li><li><strong>8:15 PM</strong> — Lightning demos &amp; next steps for community tooling</li></ul>",
      slug: "rattle-rd-01",
      startTime: new Date("2026-12-22T02:30:00Z"),
      timezone: "America/Los_Angeles",
      title: "Rattle Research & Development Meeting",
      type: "hybrid",
      visibility: "public",
    })
    .onConflictDoNothing();

  console.log(
    "Seeded Rattle Research & Development Meeting (/e/rattle-rd-01)."
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(0);
  });
