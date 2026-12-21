import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import {
  GeistPixelCircle,
  GeistPixelGrid,
  GeistPixelLine,
  GeistPixelSquare,
  GeistPixelTriangle,
} from "geist/font/pixel";
import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Instrument_Serif,
} from "next/font/google";
import { ThemeProvider } from "next-themes";
import { extractRouterConfig } from "uploadthing/server";
import { JsonLd } from "@/components/seo/json-ld";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getAppUrl } from "@/lib/app-url";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo/structured-data";
import { ourFileRouter } from "@/lib/uploadthing";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";
import "streamdown/styles.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-ibm-sans",
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-mono",
  weight: ["400", "500", "600"],
});

const instrumentSerif = Instrument_Serif({
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: ["400"],
});

const SITE_NAME = "Rattleskin";
const SITE_TITLE = "Rattleskin Events · rattle.skin";
const SITE_DESCRIPTION =
  "Meetups, Proof Jams, and community events for Anthropic's Rattle language. A single byte is deadly. Prove yours with Rattle.";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  applicationName: SITE_NAME,
  creator: SITE_NAME,
  description: SITE_DESCRIPTION,
  keywords: [
    "rattle language",
    "rattleskin",
    "formal verification",
    "AnTT",
    "proof jam",
    "rattle meetup",
    "rattle.skin",
  ],
  manifest: "/manifest.webmanifest",
  metadataBase: new URL(getAppUrl()),
  openGraph: {
    description: SITE_DESCRIPTION,
    locale: "en_US",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    type: "website",
    url: "/",
  },
  publisher: SITE_NAME,
  robots: {
    follow: true,
    googleBot: {
      follow: true,
      index: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
    index: true,
  },
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  twitter: {
    card: "summary_large_image",
    description: SITE_DESCRIPTION,
    title: SITE_TITLE,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { color: "#f4f1ea", media: "(prefers-color-scheme: light)" },
    { color: "#0c0e0c", media: "(prefers-color-scheme: dark)" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable} ${instrumentSerif.variable} ${GeistPixelSquare.variable} ${GeistPixelGrid.variable} ${GeistPixelCircle.variable} ${GeistPixelTriangle.variable} ${GeistPixelLine.variable} h-full antialiased`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <JsonLd data={buildOrganizationJsonLd()} id="ld-organization" />
        <JsonLd data={buildWebSiteJsonLd()} id="ld-website" />
        <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
          enableSystem={false}
        >
          <QueryProvider>
            <TooltipProvider>
              {children}
              <Toaster />
            </TooltipProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
