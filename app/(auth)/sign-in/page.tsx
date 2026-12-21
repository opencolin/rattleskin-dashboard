"use client";

import { AtSignIcon, CheckCircle2Icon, Loader2Icon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const MAIN_SITE =
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin";

function isLocalPath(path: string | null): path is string {
  return (
    typeof path === "string" && path.startsWith("/") && !path.startsWith("//")
  );
}

function resolveCallbackUrl(raw: string | null): string {
  if (!raw) {
    return "/dashboard";
  }
  if (isLocalPath(raw)) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "rattle.skin" ||
      parsed.hostname.endsWith(".rattle.skin") ||
      parsed.hostname.endsWith(".onrender.com")
    ) {
      return raw;
    }
  } catch {
    return "/dashboard";
  }
  return "/dashboard";
}

function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = resolveCallbackUrl(searchParams.get("callbackUrl"));
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed?.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authClient.signIn.magicLink({
        callbackURL: callbackUrl,
        email: trimmed,
      });

      if (result.error) {
        toast.error(result.error.message || "Failed to send magic link");
        return;
      }

      setSentEmail(trimmed);
      toast.success("Magic link sent! Check your email.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md scale-corner">
      <CardHeader className="text-center">
        <div className="mb-3 flex justify-center">
          <a className="transition-opacity hover:opacity-85" href={MAIN_SITE}>
            <Logo />
          </a>
        </div>
        <CardTitle className="font-normal font-serif text-3xl">
          Sign in with Magic Link
        </CardTitle>
        <CardDescription>
          No password needed — we&apos;ll email you a one-click sign-in link for
          rattle.skin &amp; community meetups.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sentEmail ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/10 p-4 text-sm">
              <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="font-medium text-foreground">Check your inbox</p>
                <p className="mt-1 text-muted-foreground">
                  We sent a magic sign-in link to{" "}
                  <span className="font-mono text-foreground">{sentEmail}</span>
                  . Click the link to finish signing in.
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
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <AtSignIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  autoComplete="email"
                  className="pl-9"
                  disabled={isLoading}
                  id="email"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  required
                  type="email"
                  value={email}
                />
              </div>
            </div>

            <Button className="w-full" disabled={isLoading} type="submit">
              {isLoading ? (
                <>
                  <Loader2Icon className="mr-2 size-4 animate-spin" />
                  Sending link...
                </>
              ) : (
                "Send Magic Link"
              )}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-muted-foreground text-xs">
          One passwordless session shared across{" "}
          <a className="text-primary underline" href={MAIN_SITE}>
            rattle.skin
          </a>{" "}
          and meetups.
        </p>
      </CardContent>
    </Card>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
