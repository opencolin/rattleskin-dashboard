"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { RATTLESKIN_URL } from "@/lib/rattleskin";

const subscription = z.object({
  email: z.string().trim().pipe(z.email()),
  frequency: z.enum(["daily", "weekly"]),
});

const subscriptionResponse = z.object({
  alreadySubscribed: z.boolean().optional(),
  frequency: subscription.shape.frequency.optional(),
  subscribed: z.literal(true),
});

export interface DigestSubscriptionState {
  message: string;
  status: "idle" | "success" | "info" | "error";
}

export async function subscribeToDigest(
  _previousState: DigestSubscriptionState,
  formData: FormData
): Promise<DigestSubscriptionState> {
  const session = await getSession(await headers());
  if (!session?.user) {
    return { message: "Sign in to subscribe to the digest.", status: "error" };
  }

  const parsed = subscription.safeParse({
    email: formData.get("email"),
    frequency: formData.get("frequency"),
  });
  if (!parsed.success) {
    return {
      message: "Enter a valid email address and choose daily or weekly.",
      status: "error",
    };
  }

  const unavailable: DigestSubscriptionState = {
    message: "Could not confirm your subscription. Try again in a moment.",
    status: "error",
  };

  try {
    const response = await fetch(`${RATTLESKIN_URL}/api/subscribe`, {
      body: JSON.stringify(parsed.data),
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return unavailable;
    }

    const result = subscriptionResponse.safeParse(await response.json());
    if (!result.success) {
      return unavailable;
    }
    if (result.data.alreadySubscribed) {
      return {
        message:
          "This address is already subscribed. Its frequency hasn’t changed.",
        status: "info",
      };
    }
    if (result.data.frequency !== parsed.data.frequency) {
      return unavailable;
    }
    return {
      message: `Subscribed to the ${result.data.frequency} digest.`,
      status: "success",
    };
  } catch {
    return unavailable;
  }
}
