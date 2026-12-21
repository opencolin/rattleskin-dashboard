import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { eventQuestions, events, user } from "../lib/db/schema";

const HOST_ID = "rattleskin-host";

const RICH_DESCRIPTION_DOC = {
  content: [
    {
      content: [
        {
          marks: [{ type: "bold" }],
          text: "A single byte is deadly. Prove yours with Rattle.",
          type: "text",
        },
      ],
      type: "paragraph",
    },
    {
      attrs: { level: 2 },
      content: [{ text: "What is Rattle?", type: "text" }],
      type: "heading",
    },
    {
      content: [
        { marks: [{ type: "bold" }], text: "Rattle", type: "text" },
        {
          text: " is Anthropic's open-source research preview of a Rust-like, dependently-typed systems language built for a world where AI writes most code. Functions carry inline ",
          type: "text",
        },
        { marks: [{ type: "code" }], text: "requires", type: "text" },
        { text: " and ", type: "text" },
        { marks: [{ type: "code" }], text: "ensures", type: "text" },
        { text: " contracts written in ", type: "text" },
        { marks: [{ type: "bold" }], text: "AnTT", type: "text" },
        {
          text: " (a Cartesian cubical proof assistant with 230,000+ Mathlib theorems checked), and a verified, self-hosted O3 backend carries those proofs all the way down to executable ",
          type: "text",
        },
        {
          marks: [{ type: "bold" }],
          text: "x86-64 Linux machine bytes",
          type: "text",
        },
        { text: " — including inside ", type: "text" },
        { marks: [{ type: "code" }], text: "unsafe", type: "text" },
        { text: " blocks.", type: "text" },
      ],
      type: "paragraph",
    },
    {
      content: [
        {
          marks: [{ type: "italic" }],
          text: "Honest trust boundary: Rattle is an unaudited research preview (x86-64 Linux only). The AnTT kernel, frontend lowering to MIR, x86/Linux machine model, and any FFI contracts remain part of the trusted computing base.",
          type: "text",
        },
      ],
      type: "paragraph",
    },
    {
      attrs: { level: 2 },
      content: [{ text: "Agenda (Mon, Dec 21 · PST)", type: "text" }],
      type: "heading",
    },
    {
      content: [
        {
          content: [
            {
              content: [
                { marks: [{ type: "bold" }], text: "17:00", type: "text" },
                {
                  text: " — Doors, pizza, and pre-bootstrapped Rattle cloud sandboxes",
                  type: "text",
                },
              ],
              type: "paragraph",
            },
          ],
          type: "listItem",
        },
        {
          content: [
            {
              content: [
                { marks: [{ type: "bold" }], text: "17:30", type: "text" },
                {
                  text: " — Architecture walkthrough: Rattle MIR → AnTT → x86-model",
                  type: "text",
                },
              ],
              type: "paragraph",
            },
          ],
          type: "listItem",
        },
        {
          content: [
            {
              content: [
                { marks: [{ type: "bold" }], text: "18:15", type: "text" },
                { text: " — Lightning talks: ", type: "text" },
                { marks: [{ type: "code" }], text: "proofloop", type: "text" },
                {
                  text: ", parser spec bugs, and open-source ports",
                  type: "text",
                },
              ],
              type: "paragraph",
            },
          ],
          type: "listItem",
        },
        {
          content: [
            {
              content: [
                { marks: [{ type: "bold" }], text: "18:45", type: "text" },
                {
                  text: " — Live Proof Jam: verify a tiny parser or SIMD kernel in 60 min",
                  type: "text",
                },
              ],
              type: "paragraph",
            },
          ],
          type: "listItem",
        },
      ],
      type: "bulletList",
    },
  ],
  type: "doc",
};

const EVENT_DATA = {
  capacity: 60,
  coverImage: "/presets/rattle-rd-01-square.jpg",
  description:
    "A hands-on evening at Hacker House, Alamo Square, San Francisco (+ livestream) dissecting Rattle's MIR logic, AnTT's cubical tactics, and the verified AVX-512 zlib demo — followed by a live 60-minute Proof Jam.",
  endTime: new Date("2026-12-22T04:00:00Z"),
  hostId: HOST_ID,
  location: "Hacker House, Alamo Square, San Francisco",
  locationDetails:
    "Alamo Square, San Francisco · Exact address, door code & livestream link shared upon approval.",
  requiresApproval: true,
  richDescription: JSON.stringify(RICH_DESCRIPTION_DOC),
  slug: "rattle-rd-01",
  startTime: new Date("2026-12-22T01:00:00Z"),
  timezone: "America/Los_Angeles",
  title: "Rattle Research & Development Meeting",
  type: "hybrid" as const,
  visibility: "public" as const,
};

const APPLICATION_QUESTIONS = [
  {
    id: "rattle-rd-01-q1",
    label: "Name (or nickname)",
    order: 0,
    required: true,
    type: "text" as const,
  },
  {
    id: "rattle-rd-01-q2",
    label: "Company / University",
    order: 1,
    required: true,
    type: "company" as const,
  },
  {
    id: "rattle-rd-01-q3",
    label: "GitHub URL or handle",
    order: 2,
    required: false,
    type: "social_profile" as const,
  },
  {
    id: "rattle-rd-01-q4",
    label: "LinkedIn URL",
    order: 3,
    required: false,
    type: "social_profile" as const,
  },
  {
    id: "rattle-rd-01-q5",
    label: "X (Twitter) handle",
    order: 4,
    required: false,
    type: "social_profile" as const,
  },
  {
    id: "rattle-rd-01-q6",
    label: "Topic of a talk you'd like to present (optional)",
    order: 5,
    required: false,
    type: "paragraph" as const,
  },
  {
    id: "rattle-rd-01-q7",
    label: "How did you receive this invite?",
    order: 6,
    required: true,
    type: "text" as const,
  },
];

async function seed() {
  await db
    .insert(user)
    .values({
      bio: "Independent community hub for Anthropic's Rattle language (rattle.skin).",
      email: "host@rattle.skin",
      emailVerified: true,
      id: HOST_ID,
      name: "opencolin",
    })
    .onConflictDoNothing();

  const [owner] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, "colin@lowenberg.org"))
    .limit(1);
  if (owner) {
    await db
      .update(user)
      .set({ name: "opencolin" })
      .where(eq(user.id, owner.id));
  }
  const hostId = owner?.id ?? HOST_ID;

  await db
    .insert(events)
    .values({ ...EVENT_DATA, hostId })
    .onConflictDoUpdate({
      set: {
        coverImage: EVENT_DATA.coverImage,
        description: EVENT_DATA.description,
        endTime: EVENT_DATA.endTime,
        hostId,
        location: EVENT_DATA.location,
        locationDetails: EVENT_DATA.locationDetails,
        requiresApproval: EVENT_DATA.requiresApproval,
        richDescription: EVENT_DATA.richDescription,
        startTime: EVENT_DATA.startTime,
        title: EVENT_DATA.title,
      },
      target: events.slug,
    });

  const [ev] = await db
    .select({ id: events.id })
    .from(events)
    .where(eq(events.slug, EVENT_DATA.slug))
    .limit(1);

  if (ev) {
    await Promise.all(
      APPLICATION_QUESTIONS.map((q) =>
        db
          .insert(eventQuestions)
          .values({ ...q, eventId: ev.id })
          .onConflictDoUpdate({
            set: {
              label: q.label,
              order: q.order,
              required: q.required,
              type: q.type,
            },
            target: eventQuestions.id,
          })
      )
    );
  }

  console.log(
    "Synced Rattle Research & Development Meeting (/e/rattle-rd-01) with Tiptap richDescription and 7 application questions."
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(0);
  });
