import { BookOpen, GitPullRequest } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DigestSubscription } from "@/components/rattle/digest-subscription";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { RATTLESKIN_URL } from "@/lib/rattleskin";

interface DigestHistoryRow {
  created_at: string;
  digest_date: string;
  open_issues: number;
  open_prs: number;
  repos_count: number;
  subject: string;
  summary_text: string;
}

interface DigestHistoryResponse {
  history: DigestHistoryRow[];
  today?: {
    stats: { openIssues: number; openPrs: number; repos: number };
    subject: string;
    text: string;
  };
}

async function fetchDigestHistory(): Promise<DigestHistoryResponse | null> {
  try {
    const res = await fetch(`${RATTLESKIN_URL}/api/digest/history`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as DigestHistoryResponse;
  } catch {
    return null;
  }
}

export default async function DashboardDigestPage() {
  const session = await getSession(await headers());
  if (!session?.user) {
    redirect("/sign-in");
  }

  const data = await fetchDigestHistory();
  const history = data?.history ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-normal font-serif text-3xl text-foreground">
            Daily Digest &amp; History
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Automated daily rollups across all watched Rattle repositories on{" "}
            <span className="font-mono text-foreground">rattle.skin</span>.
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link
            href={`${RATTLESKIN_URL}/feed.xml`}
            rel="noreferrer"
            target="_blank"
          >
            RSS Feed
          </Link>
        </Button>
      </div>

      <DigestSubscription email={session.user.email} />

      {data?.today ? (
        <Card className="scale-corner">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-primary text-xs uppercase tracking-wider">
                ◈ Latest Issue
              </p>
              <CardTitle className="mt-1 font-normal font-serif text-2xl">
                {data.today.subject}
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{data.today.stats.repos} repos</Badge>
              <Badge variant="secondary">
                <GitPullRequest className="mr-1 size-3" />
                {data.today.stats.openPrs} PRs
              </Badge>
              <Badge variant="secondary">
                {data.today.stats.openIssues} issues
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-md border border-border bg-background p-4 font-mono text-foreground text-xs leading-relaxed">
              {data.today.text}
            </pre>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground text-sm">
            Could not load today&apos;s digest from{" "}
            <span className="font-mono">{RATTLESKIN_URL}</span>. Try refreshing
            in a moment.
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          <h2 className="font-medium font-mono text-foreground text-sm uppercase tracking-wider">
            Digest Archive ({history.length})
          </h2>
        </div>

        {history.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground text-sm">
              Daily digest archive will populate automatically each day.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {history.map((entry) => (
              <details
                className="group rounded-lg border border-border bg-card"
                key={entry.digest_date}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 hover:bg-accent/40">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-primary text-xs">
                      {entry.digest_date}
                    </span>
                    <span className="font-medium text-foreground text-sm">
                      {entry.subject}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-muted-foreground text-xs">
                    <span>{entry.open_prs} PRs</span>
                    <span>·</span>
                    <span>{entry.open_issues} issues</span>
                    <span>·</span>
                    <span>{entry.repos_count} repos</span>
                  </div>
                </summary>
                <div className="border-border border-t px-5 py-4">
                  <pre className="max-h-[360px] overflow-auto whitespace-pre-wrap rounded-md border border-border bg-background p-4 font-mono text-muted-foreground text-xs leading-relaxed">
                    {entry.summary_text}
                  </pre>
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
