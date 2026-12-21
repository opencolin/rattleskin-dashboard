import Link from "next/link";
import { GitHubIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Separator } from "@/components/ui/separator";

const MAIN_SITE =
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin";

const sections = [
  {
    links: [
      { external: true, href: MAIN_SITE, label: "rattle.skin Home" },
      { external: false, href: "/events", label: "Meetings & Proof Jams" },
      { external: true, href: `${MAIN_SITE}/#queue`, label: "Review Queue" },
      { external: true, href: `${MAIN_SITE}/#projects`, label: "Projects" },
    ],
    title: "Rattleskin",
  },
  {
    links: [
      { external: false, href: "/sign-in", label: "Sign In" },
      { external: false, href: "/dashboard", label: "Host Dashboard" },
      { external: true, href: `${MAIN_SITE}/feed.xml`, label: "RSS Feed" },
      { external: true, href: `${MAIN_SITE}/mcp`, label: "MCP Endpoint" },
    ],
    title: "Community",
  },
  {
    links: [
      {
        external: true,
        href: "https://github.com/opencolin/rattleskin",
        label: "Rattleskin Source",
      },
      {
        external: true,
        href: "https://github.com/anthropics/rattle",
        label: "anthropics/rattle",
      },
    ],
    title: "Open Source",
  },
];

export function Footer() {
  return (
    <footer
      className="w-full border-border border-t bg-background"
      role="contentinfo"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-4">
            <a aria-label="Go to rattle.skin" href={MAIN_SITE}>
              <Logo />
            </a>
            <p className="max-w-xs text-muted-foreground text-sm leading-relaxed">
              Unofficial open-source community hub, meetups, and Proof Jams for
              Anthropic&apos;s Rattle language. Not affiliated with Anthropic.
            </p>
            <div className="flex items-center gap-2">
              <a
                aria-label="Rattleskin GitHub"
                className="inline-flex items-center justify-center rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                href="https://github.com/opencolin/rattleskin"
                rel="noopener noreferrer"
                target="_blank"
              >
                <GitHubIcon className="size-4" />
              </a>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="col-span-1 grid grid-cols-2 gap-8 sm:col-span-2 sm:grid-cols-3 lg:col-span-8 lg:gap-12"
          >
            {sections.map((section) => (
              <div className="flex flex-col gap-3" key={section.title}>
                <h4 className="font-medium font-mono text-muted-foreground text-xs uppercase tracking-wider">
                  {section.title}
                </h4>
                <ul className="flex flex-col gap-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          className="text-foreground/80 text-sm transition-colors hover:text-primary"
                          href={link.href}
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          className="text-foreground/80 text-sm transition-colors hover:text-primary"
                          href={link.href}
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <Separator aria-hidden="true" role="presentation" />

        <div className="flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
          <p className="font-mono text-muted-foreground text-xs">
            rattle.skin · Independent community hub (Apache-2.0)
          </p>
          <p className="font-mono text-muted-foreground text-xs">
            Meetings powered by OpenLuma
          </p>
        </div>
      </div>
    </footer>
  );
}
