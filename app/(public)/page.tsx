import type { Metadata } from "next";
import Link from "next/link";
import { HeroSection } from "@/components/layout/hero-section";
import { Button } from "@/components/ui/button";
import { buildPageMetadata } from "@/lib/seo/metadata";

const MAIN_SITE =
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin";

const HOME_DESCRIPTION =
  "Meetups, Proof Jams, and community events for Anthropic's Rattle language on rattle.skin.";

export const metadata: Metadata = buildPageMetadata({
  description: HOME_DESCRIPTION,
  images: ["/opengraph-image"],
  path: "/",
});

export default function HomePage() {
  return (
    <div>
      <HeroSection />

      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        <div aria-hidden="true" className="rattle-divider">
          ◇─◈─◇
        </div>
      </div>
      <section className="py-14">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-3">
          <div className="scale-corner rounded-lg border border-border bg-card p-6">
            <p className="font-mono text-primary text-xs uppercase tracking-wider">
              ◈◈◈ Proof Jams
            </p>
            <h2 className="mt-2 font-normal font-serif text-2xl text-foreground">
              Pre-bootstrapped sandboxes
            </h2>
            <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
              Every meetup includes cloud x86-64 Linux sandboxes with Rattle
              &amp; AnTT pre-built so you spend the evening proving, not
              compiling.
            </p>
          </div>

          <div className="scale-corner rounded-lg border border-border bg-card p-6">
            <p className="font-mono text-primary text-xs uppercase tracking-wider">
              ◈◈ Shared Identity
            </p>
            <h2 className="mt-2 font-normal font-serif text-2xl text-foreground">
              One passwordless login
            </h2>
            <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
              Sign in once with Magic Link, GitHub, or Google across both{" "}
              <a className="text-primary underline" href={MAIN_SITE}>
                rattle.skin
              </a>{" "}
              and community meetups.
            </p>
          </div>

          <div className="scale-corner rounded-lg border border-border bg-card p-6">
            <p className="font-mono text-primary text-xs uppercase tracking-wider">
              ◈ Host Local
            </p>
            <h2 className="mt-2 font-normal font-serif text-2xl text-foreground">
              Run a chapter in your city
            </h2>
            <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
              Organize a local Rattle study group or virtual spec-review session
              with built-in RSVPs, QR check-in, and calendar invites.
            </p>
            <div className="mt-4">
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard">Open Host Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
