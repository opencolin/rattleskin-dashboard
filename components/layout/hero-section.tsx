"use client";

import { ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const MAIN_SITE =
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin";

export function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden border-border border-b py-20 md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-35"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M24 0L48 24L24 48L0 24Z' fill='none' stroke='%23d97736' stroke-opacity='0.14' stroke-width='0.75'/%3E%3C/svg%3E\")",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 35%, black 20%, transparent 80%)",
        }}
      />

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col items-start">
          <p className="mb-5 font-mono text-primary text-xs uppercase tracking-[0.14em]">
            ◈ Rattleskin Meetups &amp; Proof Jams · rattle.skin
          </p>

          <h1 className="max-w-3xl font-normal font-serif text-5xl text-foreground leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
            A single byte is deadly.{" "}
            <em className="text-primary italic">Prove yours with Rattle.</em>
          </h1>

          <p className="mt-6 max-w-2xl text-base text-muted-foreground leading-relaxed sm:text-lg">
            In-person &amp; livestreamed Rattle meetups, weekend Proof Jams, and
            live AnTT spec workshops. Skip the 5-hour bootstrap, write real
            contracts, and verify code down to x86-64 machine bytes.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/events">
                <CalendarDays className="mr-2 size-4" />
                Browse Meetups
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/sign-in">Sign In / Host a Meetup</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href={MAIN_SITE}>← Back to rattle.skin</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
