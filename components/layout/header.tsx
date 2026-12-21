"use client";

import Link from "next/link";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useScroll } from "@/hooks/use-scroll";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const MAIN_SITE =
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin";

export const navLinks = [
  {
    external: false,
    href: "/events",
    label: "Meetups",
  },
  {
    external: true,
    href: `${MAIN_SITE}/#queue`,
    label: "Review Queue",
  },
  {
    external: true,
    href: `${MAIN_SITE}/#projects`,
    label: "Projects",
  },
  {
    external: true,
    href: `${MAIN_SITE}/#digest`,
    label: "Digest",
  },
];

export function Header() {
  const scrolled = useScroll(10);
  const { data: session } = authClient.useSession();
  const isAuthenticated = !!session?.user;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-border/80 border-b bg-background/85 backdrop-blur-md transition-colors",
        {
          "bg-background/95": scrolled,
        }
      )}
    >
      <nav className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            className="rounded-md py-1 transition-opacity hover:opacity-85"
            href={MAIN_SITE}
          >
            <Logo />
          </a>
        </div>
        <div className="hidden items-center gap-1.5 md:flex">
          <div className="flex items-center gap-1">
            {navLinks.map((link) =>
              link.external ? (
                <Button asChild key={link.label} size="sm" variant="ghost">
                  <a href={link.href}>{link.label}</a>
                </Button>
              ) : (
                <Button asChild key={link.label} size="sm" variant="ghost">
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              )
            )}
          </div>
          {isAuthenticated ? (
            <Button asChild size="sm">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link href="/sign-in">Sign In</Link>
            </Button>
          )}
          <ThemeToggle />
        </div>
        <MobileNav />
      </nav>
    </header>
  );
}
