"use client";

import { AtSignIcon, CheckCircle2Icon, Loader2Icon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { useState } from "react";
import { toast } from "sonner";
import { AuthDivider } from "@/components/auth-divider";
import { GoogleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FlickeringGrid } from "@/components/ui/flickering-grid";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { MetalButton } from "@/components/ui/metal-button";
import { PixelHeading } from "@/components/ui/pixel-heading-character";
import { PixelParagraph } from "@/components/ui/pixel-paragraph-words";
import { authClient } from "@/lib/auth-client";
import { cn, isLocalPath } from "@/lib/utils";

const ALLOWED_EXTERNAL_ORIGINS = new Set([
  "http://localhost:3477",
  "https://rattle.skin",
]);

function resolveCallbackUrl(raw: string | null): string {
  if (!raw) {
    return "/dashboard";
  }
  if (isLocalPath(raw)) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (ALLOWED_EXTERNAL_ORIGINS.has(parsed.origin)) {
      return parsed.toString();
    }
  } catch {
    // fall through
  }
  return "/dashboard";
}

export default function SignInPage() {
  const searchParams = useSearchParams();
  const callbackUrl = resolveCallbackUrl(searchParams.get("callbackUrl"));
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const { resolvedTheme } = useTheme();
  const gridColor =
    resolvedTheme === "dark" ? "rgb(255,255,255)" : "rgb(0,0,0)";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "").trim();

    const { error } = await authClient.signIn.magicLink({
      callbackURL: callbackUrl,
      email,
    });

    if (error) {
      toast.error(error.message ?? "Failed to send magic link");
      setLoading(false);
      return;
    }

    setSentEmail(email);
    toast.success("Magic link sent — check your inbox.");
    setLoading(false);
  }

  async function handleGoogleSignIn() {
    setSocialLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        callbackURL: callbackUrl,
        provider: "google",
      });

      if (error) {
        toast.error(error.message ?? "Failed to connect to Google");
        setSocialLoading(false);
      }
    } catch {
      toast.error("Failed to connect to Google. Please try again.");
      setSocialLoading(false);
    }
  }

  async function handleGithubSignIn() {
    setSocialLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        callbackURL: callbackUrl,
        provider: "github",
      });

      if (error) {
        toast.error(error.message ?? "Failed to connect to GitHub");
        setSocialLoading(false);
      }
    } catch {
      toast.error("Failed to connect to GitHub. Please try again.");
      setSocialLoading(false);
    }
  }

  return (
    <div className="relative w-full overflow-hidden md:h-screen">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
        }}
      >
        <FlickeringGrid
          className="size-full"
          color={gridColor}
          flickerChance={0.1}
          gridGap={6}
          maxOpacity={0.05}
          squareSize={4}
        />
      </div>
      <div
        className={cn(
          "relative mx-auto flex min-h-screen w-full max-w-sm flex-col justify-between p-6 md:p-8"
        )}
      >
        <div className="flex justify-center">
          <a
            className="inline-flex items-center gap-2.5 font-medium font-mono text-foreground text-sm tracking-tight"
            href={
              process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin"
            }
          >
            <svg
              aria-hidden="true"
              className="size-5 text-[#d97736]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="M12 2L19 7L12 12L5 7L12 2Z" />
              <path d="M12 8L19 13L12 18L5 13L12 8Z" />
              <path d="M12 14L17 18L12 22L7 18L12 14Z" />
            </svg>
            <span>
              rattleskin{" "}
              <span className="text-muted-foreground">/ rattle.skin</span>
            </span>
          </a>
        </div>

        <div className="fade-in slide-in-from-bottom-4 w-full animate-in space-y-4 duration-600">
          <div className="flex flex-col space-y-1">
            <PixelHeading
              as="h1"
              autoPlay
              className="font-bold text-2xl tracking-wide"
              cycleInterval={300}
              mode="wave"
              showLabel={false}
              staggerDelay={80}
            >
              Sign in with email
            </PixelHeading>
            <PixelParagraph
              className="text-base text-muted-foreground"
              font="circle"
              pixelWordClassName="text-foreground"
              pixelWords={["magic link"]}
              text="Enter your email and we'll send a one-click magic link — no password required."
            />
          </div>

          {sentEmail ? (
            <div className="space-y-4 rounded-lg border bg-card p-4 text-sm">
              <div className="flex items-start gap-2.5">
                <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">
                    Check your inbox
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    We sent a magic sign-in link to{" "}
                    <span className="font-mono text-foreground">
                      {sentEmail}
                    </span>
                    .
                  </p>
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => setSentEmail(null)}
                type="button"
                variant="outline"
              >
                Use a different email
              </Button>
            </div>
          ) : (
            <>
              <form className="space-y-2.5" onSubmit={handleSubmit}>
                <InputGroup>
                  <InputGroupInput
                    autoComplete="email"
                    name="email"
                    placeholder="your.email@example.com"
                    required
                    type="email"
                  />
                  <InputGroupAddon align="inline-start">
                    <AtSignIcon />
                  </InputGroupAddon>
                </InputGroup>

                <MetalButton
                  className="w-full"
                  disabled={loading || socialLoading}
                  metalFxClassName="w-full"
                  size="sm"
                  type="submit"
                >
                  {loading ? (
                    <Loader2Icon className="mr-2 size-4 animate-spin" />
                  ) : null}
                  {loading ? "Sending magic link..." : "Send Magic Link"}
                </MetalButton>
              </form>

              <AuthDivider>OR CONTINUE WITH</AuthDivider>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  disabled={loading || socialLoading}
                  onClick={handleGithubSignIn}
                  type="button"
                  variant="outline"
                >
                  {socialLoading ? (
                    <Loader2Icon
                      className="animate-spin"
                      data-icon="inline-start"
                    />
                  ) : (
                    <svg
                      aria-hidden="true"
                      className="size-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                    </svg>
                  )}
                  {socialLoading ? "Connecting..." : "GitHub"}
                </Button>
                <Button
                  className="w-full"
                  disabled={loading || socialLoading}
                  onClick={handleGoogleSignIn}
                  type="button"
                  variant="outline"
                >
                  {socialLoading ? (
                    <Loader2Icon
                      className="animate-spin"
                      data-icon="inline-start"
                    />
                  ) : (
                    <GoogleIcon data-icon="inline-start" />
                  )}
                  {socialLoading ? "Connecting..." : "Google"}
                </Button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-muted-foreground text-xs">
          Shared account across{" "}
          <a
            className="underline underline-offset-4 hover:text-primary"
            href={
              process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin"
            }
          >
            rattle.skin
          </a>{" "}
          events &amp; community.
        </p>
      </div>
    </div>
  );
}
