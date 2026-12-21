import { readFileSync } from "node:fs";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../lib/db/schema";

function parseCsv(content: string): Record<string, string>[] {
  const text = content.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).filter((r) => r.some((v) => v.trim())).map((r) => {
    const obj: Record<string, string> = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = r[i] ?? "";
    }
    return obj;
  });
}

function extractGithubHandle(raw: string): string | null {
  const v = (raw || "").trim();
  if (!v) return null;
  const match = v.match(/github\.com\/([A-Za-z0-9_-]+)/i);
  const candidate = match ? match[1] : v.replace(/^@/, "");
  if (!/^[A-Za-z0-9_-]{2,39}$/.test(candidate)) return null;
  if (/^\d{7,}$/.test(candidate)) return null;
  if (["na", "n/a", "none", "null", "in"].includes(candidate.toLowerCase())) return null;
  return candidate;
}

function mapStatus(raw: string): "approved" | "pending" | "rejected" | "waitlisted" {
  const s = (raw || "").trim().toLowerCase();
  if (s === "approved") return "approved";
  if (s === "declined" || s === "rejected") return "rejected";
  if (s === "waitlist" || s === "waitlisted") return "waitlisted";
  return "pending";
}

async function main() {
  const csvPath = process.argv[2];
  const eventSlug = process.argv[3] || "rattle-rd-01";
  if (!csvPath) {
    console.error("Usage: bun scripts/import-luma-csv.ts <path-to-csv> [event-slug]");
    process.exit(1);
  }
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }

  const client = postgres(dbUrl, {
    ssl: dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1") ? false : "require",
  });
  const db = drizzle(client, { schema });

  const event = await db.query.events.findFirst({
    where: eq(schema.events.slug, eventSlug),
  });
  if (!event) {
    console.error(`Event not found for slug: ${eventSlug}`);
    await client.end();
    process.exit(1);
  }

  const guests = parseCsv(readFileSync(csvPath, "utf8"));
  let usersCreated = 0;
  let rsvpsInserted = 0;
  let rsvpsUpdated = 0;
  let skippedHost = 0;
  const counts: Record<string, number> = { approved: 0, pending: 0, rejected: 0, waitlisted: 0 };

  for (const g of guests) {
    const email = (g.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) continue;

    const name =
      (g.name || "").trim() ||
      [g.first_name, g.last_name].filter(Boolean).join(" ").trim() ||
      email.split("@")[0];
    const ghHandle = extractGithubHandle(g.GitHub || "");
    const avatarUrl = ghHandle ? `https://avatars.githubusercontent.com/${encodeURIComponent(ghHandle)}?s=160` : null;
    const company = (g.Company || "").trim();
    const status = mapStatus(g.approval_status || "");
    const createdAt = g.created_at ? new Date(g.created_at) : new Date();
    const validCreatedAt = Number.isNaN(createdAt.getTime()) ? new Date() : createdAt;

    let existingUser = await db.query.user.findFirst({
      where: eq(schema.user.email, email),
    });

    if (!existingUser) {
      const id = crypto.randomUUID();
      await db.insert(schema.user).values({
        id,
        name,
        email,
        emailVerified: false,
        image: avatarUrl,
        bio: company || null,
        createdAt: validCreatedAt,
        updatedAt: new Date(),
      });
      existingUser = await db.query.user.findFirst({
        where: eq(schema.user.id, id),
      });
      usersCreated++;
    } else if ((!existingUser.image && avatarUrl) || (!existingUser.bio && company)) {
      await db
        .update(schema.user)
        .set({
          image: existingUser.image ?? avatarUrl,
          bio: existingUser.bio ?? (company || null),
          updatedAt: new Date(),
        })
        .where(eq(schema.user.id, existingUser.id));
    }

    if (!existingUser) continue;
    if (existingUser.id === event.hostId) {
      skippedHost++;
      continue;
    }

    const customAnswers: Record<string, string | boolean> = {};
    if (company) customAnswers.Company = company;
    if ((g.GitHub || "").trim()) customAnswers.GitHub = g.GitHub.trim();
    if ((g.LinkedIn || "").trim()) customAnswers.LinkedIn = g.LinkedIn.trim();
    if ((g["X (Twitter)"] || "").trim()) customAnswers["X (Twitter)"] = g["X (Twitter)"].trim();
    const talk = (g["Topic of a talk you'd like to present (optional)"] || "").trim();
    if (talk) customAnswers["Talk Topic"] = talk;
    const inv = (g["How did you receive this invite?"] || "").trim();
    if (inv) customAnswers["Invite Source"] = inv;
    if ((g.guest_id || "").trim()) customAnswers["Luma Guest ID"] = g.guest_id.trim();

    const existingRsvp = await db.query.rsvps.findFirst({
      where: and(eq(schema.rsvps.eventId, event.id), eq(schema.rsvps.userId, existingUser.id)),
    });

    if (!existingRsvp) {
      await db.insert(schema.rsvps).values({
        eventId: event.id,
        userId: existingUser.id,
        status,
        customAnswers,
        createdAt: validCreatedAt,
        updatedAt: new Date(),
      });
      rsvpsInserted++;
    } else {
      await db
        .update(schema.rsvps)
        .set({
          status,
          customAnswers,
          updatedAt: new Date(),
        })
        .where(eq(schema.rsvps.id, existingRsvp.id));
      rsvpsUpdated++;
    }
    counts[status] = (counts[status] || 0) + 1;
  }

  console.log(
    JSON.stringify(
      {
        eventSlug: event.slug,
        eventTitle: event.title,
        csvRows: guests.length,
        usersCreated,
        rsvpsInserted,
        rsvpsUpdated,
        skippedHost,
        statuses: counts,
      },
      null,
      2
    )
  );
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
