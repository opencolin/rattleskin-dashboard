"use client";

import {
  CircleDot,
  ExternalLink,
  GitPullRequest,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { LangSelect } from "@/components/rattle/lang-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  useRattleLang,
  useRattleTranslate,
} from "@/hooks/use-rattle-translate";
import type { RattleItem } from "@/lib/rattleskin";

interface QueueViewProps {
  initialItems: RattleItem[];
  kind: "pr" | "issue";
  subtitle: string;
  title: string;
}

export function QueueView({
  initialItems,
  kind,
  subtitle,
  title,
}: QueueViewProps) {
  const [items, setItems] = useState<RattleItem[]>(initialItems);
  const [query, setQuery] = useState("");
  const [repoFilter, setRepoFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const { lang, setLang } = useRattleLang();
  const textsToTranslate = useMemo(
    () => items.flatMap((i) => [i.title, i.summary]),
    [items]
  );
  const tr = useRattleTranslate(textsToTranslate, lang);

  const repos = useMemo(
    () => Array.from(new Set(items.map((i) => i.repo_full_name))).sort(),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (repoFilter !== "all" && item.repo_full_name !== repoFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(q) ||
        (item.summary ?? "").toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.repo_full_name.toLowerCase().includes(q)
      );
    });
  }, [items, query, repoFilter]);

  async function handleSync() {
    setSyncing(true);
    try {
      await fetch("/api/rattle/sync", { method: "POST" });
      const res = await fetch(`/api/rattle/items?kind=${kind}`);
      if (res.ok) {
        const data = (await res.json()) as { items?: RattleItem[] };
        setItems(data.items ?? []);
        toast.success("Synced latest from GitHub");
      }
    } catch {
      toast.error("Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  const Icon = kind === "pr" ? GitPullRequest : CircleDot;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-normal font-serif text-3xl text-foreground">
            {title}
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">{subtitle}</p>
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
            Sync GitHub
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${kind === "pr" ? "pull requests" : "issues"}...`}
            value={query}
          />
        </div>
        <select
          aria-label="Filter by repository"
          className="h-9 rounded-md border border-input bg-card px-3 font-mono text-foreground text-xs"
          onChange={(e) => setRepoFilter(e.target.value)}
          value={repoFilter}
        >
          <option value="all">All repos ({items.length})</option>
          {repos.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground text-sm">
            No matching {kind === "pr" ? "pull requests" : "issues"} found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <details
              className="group rounded-lg border border-border bg-card transition-colors hover:border-primary/40"
              key={`${item.repo_full_name}-${item.number}`}
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="font-mono text-[11px]" variant="outline">
                      <Icon className="mr-1 size-3 text-primary" />
                      {item.repo_full_name}#{item.number}
                    </Badge>
                    {item.draft === 1 ? (
                      <Badge
                        className="font-mono text-[11px]"
                        variant="secondary"
                      >
                        Draft
                      </Badge>
                    ) : null}
                    <span className="font-mono text-muted-foreground text-xs">
                      by @{item.author}
                    </span>
                  </div>
                  <p className="font-medium text-foreground text-sm leading-snug">
                    {tr(item.title)}
                  </p>
                  {item.summary ? (
                    <p className="line-clamp-2 text-muted-foreground text-xs leading-relaxed">
                      {tr(item.summary)}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-muted-foreground text-xs">
                    <MessageSquare className="size-3.5" />
                    {item.comments_count}
                  </span>
                  <a
                    className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 font-mono text-foreground text-xs hover:border-primary/60"
                    href={item.html_url}
                    onClick={(e) => e.stopPropagation()}
                    rel="noreferrer"
                    target="_blank"
                  >
                    GitHub
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              </summary>
              {item.body ? (
                <div className="border-border border-t px-4 py-3">
                  <pre className="max-h-96 overflow-auto whitespace-pre-wrap font-mono text-muted-foreground text-xs leading-relaxed">
                    {item.body}
                  </pre>
                </div>
              ) : null}
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
