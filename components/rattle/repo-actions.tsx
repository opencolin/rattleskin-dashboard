"use client";

import { Loader2, Plus, RefreshCw } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function RepoActions({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const [repoInput, setRepoInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const val = repoInput.trim();
    if (!val) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/rattle/repos", {
        body: JSON.stringify({ repo: val }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "Could not add repository");
        return;
      }
      setRepoInput("");
      toast.success(`Now watching ${val}`);
      await onRefresh();
    } catch {
      toast.error("Failed to submit repository");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    try {
      const res = await fetch("/api/rattle/sync", { method: "POST" });
      if (!res.ok) {
        toast.error("Sync failed");
        return;
      }
      await onRefresh();
      toast.success("Synced all watched repositories");
    } catch {
      toast.error("Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-3">
        <form className="flex grow flex-wrap gap-3" onSubmit={handleAdd}>
          <Input
            aria-label="GitHub repository to watch"
            className="min-w-0 grow basis-56 font-mono text-sm"
            disabled={submitting || syncing}
            onChange={(e) => setRepoInput(e.target.value)}
            placeholder="owner/repo or GitHub URL"
            required
            value={repoInput}
          />
          <Button
            disabled={submitting || syncing}
            type="submit"
            variant="outline"
          >
            {submitting ? (
              <Loader2 className="size-4 motion-safe:animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            Watch Repo
          </Button>
        </form>
        <Button
          disabled={submitting || syncing}
          onClick={handleSync}
          type="button"
          variant="outline"
        >
          {syncing ? (
            <Loader2 className="size-4 motion-safe:animate-spin" />
          ) : (
            <RefreshCw className="size-4" />
          )}
          Sync Repos
        </Button>
      </CardContent>
    </Card>
  );
}
