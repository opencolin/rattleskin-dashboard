"use client";

import { ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const MAIN_SITE =
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState({ active: false, x: 50, y: 35 });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) {
      return;
    }
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      setPos({
        active: true,
        x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
        y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
      });
    };
    const onLeave = () => setPos((p) => ({ ...p, active: false }));
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <section
      className="relative w-full overflow-hidden border-border border-b py-20 md:py-28"
      ref={sectionRef}
      style={
        {
          "--mx": `${pos.x}%`,
          "--my": `${pos.y}%`,
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden="true"
        className="rattle-hero-engraving pointer-events-none absolute inset-0 -z-20"
      />
      <div
        aria-hidden="true"
        className="rattle-mesh pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="rattle-shimmer pointer-events-none absolute inset-0 -z-10"
        style={{ opacity: pos.active ? 1 : 0 }}
      />

      <div className="mx-auto w-full max-w-[1160px] px-5">
        <div className="flex flex-col items-start">
          <p className="mb-5 font-medium font-mono text-foreground text-sm uppercase tracking-[0.12em] [text-shadow:0_1px_12px_var(--background)]">
            ◈◈◈ Rattleskin Meetings &amp; Proof Jams · rattle.skin
          </p>

          <h1 className="max-w-3xl font-normal font-serif text-5xl text-foreground leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
            A single byte is deadly.{" "}
            <em className="text-primary italic">Prove yours with Rattle.</em>
          </h1>

          <p className="mt-6 max-w-xl font-medium text-foreground text-lg leading-snug [text-shadow:0_1px_14px_var(--background)] sm:text-xl">
            In-person &amp; livestreamed Rattle meetings, Proof Jams, and live
            AnTT spec workshops.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/e/rattle-rd-01">
                <CalendarDays className="mr-2 size-4" />
                Apply to join our Meeting
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/events">All Meetings</Link>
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
