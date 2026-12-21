"use client";

import Link from "next/link";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Logo } from "@/components/logo";
import { authClient } from "@/lib/auth-client";

const MAIN_SITE =
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin";

export const navLinks = [
  { external: false, href: "/events", label: "Meetings" },
  { external: true, href: `${MAIN_SITE}/#queue`, label: "Reviews" },
  { external: true, href: `${MAIN_SITE}/#repos`, label: "Repos" },
  { external: true, href: `${MAIN_SITE}/#projects`, label: "Projects" },
  { external: true, href: `${MAIN_SITE}/#digest`, label: "Digests" },
];

export function Header() {
  const { data: session } = authClient.useSession();
  const isAuthenticated = !!session?.user;

  return (
    <header className="sticky top-0 z-50 w-full border-border border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1160px] items-center justify-between gap-4 px-5">
        <a
          className="shrink-0 transition-opacity hover:opacity-85"
          href={MAIN_SITE}
        >
          <Logo />
        </a>

        <div className="hidden items-center gap-3 md:flex">
          <nav aria-label="Primary" className="flex items-center gap-4">
            {navLinks.map((link) =>
              link.external ? (
                <a
                  className="whitespace-nowrap text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  href={link.href}
                  key={link.label}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  className="whitespace-nowrap font-medium text-[13px] text-foreground transition-colors hover:text-primary"
                  href={link.href}
                  key={link.label}
                >
                  {link.label}
                </Link>
              )
            )}
            <a
              className="whitespace-nowrap rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              href={`${MAIN_SITE}/feed.xml`}
            >
              RSS
            </a>
            <a
              className="whitespace-nowrap rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary transition-colors hover:bg-primary/20"
              href={`${MAIN_SITE}/mcp`}
            >
              MCP
            </a>
          </nav>

          <ThemeToggle />

          {isAuthenticated ? (
            <Link
              className="rounded border border-primary/60 bg-primary px-3 py-1 font-mono text-primary-foreground text-xs transition-opacity hover:opacity-90"
              href="/dashboard"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              className="rounded border border-border bg-card px-3 py-1 font-mono text-foreground text-xs transition-colors hover:border-primary/60"
              href="/sign-in"
            >
              Login
            </Link>
          )}
        </div>

        <MobileNav />
      </div>

      <div
        aria-hidden="true"
        className="grid h-[2px] w-full grid-cols-5 gap-1 bg-transparent px-0"
      >
        <span className="h-full bg-primary" />
        <span className="h-full bg-border" />
        <span className="h-full bg-border" />
        <span className="h-full bg-border" />
        <span className="h-full bg-border" />
      </div>
    </header>
  );
}
