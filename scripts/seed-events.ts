import { db } from "../lib/db";
import { events, user } from "../lib/db/schema";

const HOST_ID = "rattleskin-host";

const EVENT_DATA = {
  capacity: 60,
  description:
    "A hands-on Rattle Research & Development Meeting at Hacker House, Alamo Square, San Francisco (+ livestream). What is Rattle? Anthropic's Rust-like, dependently-typed systems language that proves functional correctness from inline AnTT contracts all the way down to verified O3 x86-64 machine bytes. Includes an architecture walkthrough, lightning talks, and a 60-minute live Proof Jam.",
  endTime: new Date("2026-12-22T04:45:00Z"),
  hostId: HOST_ID,
  location: "Hacker House, Alamo Square, San Francisco",
  locationDetails:
    "Alamo Square, San Francisco · Exact address, door code & livestream link shared upon approval.",
  requiresApproval: true,
  richDescription:
    "<p><strong>A single byte is deadly. Prove yours with Rattle.</strong></p><h3>What is Rattle?</h3><p><strong>Rattle</strong> is Anthropic's open-source research preview of a Rust-like, dependently-typed systems programming language designed for a world where AI writes most code. Functions carry inline <code>requires</code> and <code>ensures</code> contracts written in <strong>AnTT</strong> (a Cartesian cubical proof assistant with 230,000+ Mathlib theorems checked), and a verified, self-hosted O3 backend carries those proofs all the way down to executable <strong>x86-64 Linux machine bytes</strong> — including inside <code>unsafe</code> blocks.</p><p><em>Trust boundary note:</em> Rattle is an unaudited research preview (x86-64 Linux only). The AnTT kernel, frontend lowering to MIR, x86/Linux machine model, and any FFI contracts remain part of the trusted computing base.</p><h3>Agenda (Mon, Dec 21 · PST)</h3><ul><li><strong>18:00</strong> — Doors, pizza, and pre-bootstrapped Rattle cloud sandboxes</li><li><strong>18:30</strong> — Architecture walkthrough: Rattle MIR &rarr; AnTT &rarr; x86-model</li><li><strong>19:15</strong> — Lightning talks: <code>proofloop</code>, parser spec bugs, and OSS ports</li><li><strong>19:45</strong> — Live Proof Jam: verify a tiny parser or SIMD kernel in 60 min</li></ul>",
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
        requiresApproval: EVENT_DATA.requiresApproval,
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
