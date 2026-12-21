"use client";

import { useActionState, useId, useState } from "react";
import {
  type DigestSubscriptionState,
  subscribeToDigest,
} from "@/actions/digest";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const initialState: DigestSubscriptionState = { message: "", status: "idle" };

export function DigestSubscription({ email }: { email: string }) {
  const emailId = useId();
  const frequencyId = useId();
  const [address, setAddress] = useState(email);
  const [frequency, setFrequency] = useState("daily");
  const [state, action, pending] = useActionState(
    subscribeToDigest,
    initialState
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Subscribe to the Rattle digest</h2>
        </CardTitle>
        <CardDescription>
          Get a daily or weekly email roundup of open pull requests, issues, and
          new community projects.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          action={action}
          aria-busy={pending}
          className="space-y-3"
          onResetCapture={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,auto)_auto] sm:items-end">
            <div className="grid min-w-0 gap-2">
              <Label htmlFor={emailId}>Email address</Label>
              <Input
                autoComplete="email"
                id={emailId}
                name="email"
                onChange={(event) => setAddress(event.target.value)}
                required
                type="email"
                value={address}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={frequencyId}>Frequency</Label>
              <Select
                name="frequency"
                onValueChange={setFrequency}
                value={frequency}
              >
                <SelectTrigger className="w-full" id={frequencyId}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full sm:w-fit"
              disabled={pending}
              type="submit"
            >
              {pending ? "Subscribing…" : "Subscribe"}
            </Button>
          </div>
          <output
            className={
              state.status === "error"
                ? "block text-destructive text-sm"
                : "block text-foreground text-sm"
            }
          >
            {state.message}
          </output>
        </form>
      </CardContent>
    </Card>
  );
}
