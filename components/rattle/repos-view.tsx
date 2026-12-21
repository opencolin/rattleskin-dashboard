"use client";

import {
  ExternalLink,
  FolderGit2,
  GitFork,
  Loader2,
  Plus,
  RefreshCw,
  Star,
} from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { LangSelect } from "@/components/rattle/lang-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  useRattleLang,
  useRattleTranslate,
} from "@/hooks/use-rattle-translate";
import type { RattleOverview, RattleRepo } from "@/lib/rattleskin";

export function ReposView({ initialRepos }: { initialRepos: RattleRepo[] }) {
  const [repos, setRepos] = useState<RattleRepo[]>(initialRepos);
  const [repoInput, setRepoInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const { lang, setLang } = useRattleLang();
  const repoTexts = useMemo(() => repos.map((r) => r.description), [repos]);
  const tr = useRattleTranslate(repoTexts, lang);

  async function refresh() {
    const res = await fetch("/api/rattle/overview");
    if (res.ok) {
      const data = (await res.json()) as RattleOverview;
      setRepos(data.repos);
    }
  }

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
      await refresh();
    } catch {
      toast.error("Failed to submit repository");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    try {
      await fetch("/api/rattle/sync", { method: "POST" });
      await refresh();
      toast.success("Synced all watched repositories");
    } catch {
      toast.error("Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-normal font-serif text-3xl text-foreground">
            Watched Repos
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            GitHub repositories monitored by Rattleskin for PRs, issues, and the
            daily digest.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LangSelect lang={lang} onChange={setLang} />
          <Button
            disabled={syncing}
            onClick={handleSync}
            size="sm"
            variant="outline"
          >
            {syncing ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 size-4" />
            )}
            Sync All
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form className="flex flex-wrap gap-3" onSubmit={handleAdd}>
            <Input
              className="min-w-[260px] flex-1 font-mono text-sm"
              disabled={submitting}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="owner/repo or https://github.com/owner/repo"
              value={repoInput}
            />
            <Button disabled={submitting} type="submit">
              {submitting ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Plus className="mr-2 size-4" />
              )}
              Watch Repo
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {repos.map((repo) => (
          <Card className="scale-corner" key={repo.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
              <div className="min-w-0">
                <CardTitle className="flex items-center gap-2 font-mono text-base">
                  <FolderGit2 className="size-4 shrink-0 text-primary" />
                  <span className="truncate">{repo.full_name}</span>
                </CardTitle>
              </div>
              <a
                className="inline-flex shrink-0 items-center gap-1 rounded border border-border px-2 py-1 font-mono text-xs hover:border-primary/60"
                href={repo.html_url}
                rel="noreferrer"
                target="_blank"
              >
                GitHub
                <ExternalLink className="size-3" />
              </a>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-muted-foreground text-sm leading-relaxed">
                {tr(repo.description) || "No description provided."}
              </p>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <Badge variant="secondary">
                  <Star className="mr-1 size-3 text-primary" />
                  {(repo.stars ?? 0).toLocaleString()}
                </Badge>
                {typeof repo.forks === "number" ? (
                  <Badge variant="secondary">
                    <GitFork className="mr-1 size-3" />
                    {repo.forks.toLocaleString()}
                  </Badge>
                ) : null}
                {repo.language ? (
                  <Badge variant="outline">{repo.language}</Badge>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
