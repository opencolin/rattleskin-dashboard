export const RATTLESKIN_URL = (
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin"
).replace(/\/+$/, "");

export interface RattleItem {
  author: string;
  body: string | null;
  comments_count: number;
  draft: number;
  html_url: string;
  id: number;
  kind: "pr" | "issue";
  labels: string | null;
  number: number;
  repo_full_name: string;
  state: string;
  summary: string | null;
  title: string;
  updated_at: string;
}

export interface RattleRepo {
  description: string | null;
  forks?: number;
  full_name: string;
  html_url: string;
  id: number;
  language: string | null;
  last_synced_at: string | null;
  open_issues: number;
  stars: number;
}

export interface RattleProject {
  author_handle: string | null;
  category: string;
  created_at: string;
  description: string;
  id: number;
  name: string;
  proof_boundary: string;
  proof_notes: string | null;
  repo_url: string;
  tagline: string;
}

export interface RattleOverview {
  counts: {
    openIssues: number;
    openPrs: number;
    projects: number;
    repos: number;
    subscribers: number;
  };
  projects: RattleProject[];
  repos: RattleRepo[];
}

export async function fetchRattleOverview(): Promise<RattleOverview | null> {
  try {
    const res = await fetch(`${RATTLESKIN_URL}/api/overview`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as RattleOverview;
  } catch {
    return null;
  }
}

export async function fetchRattleItems(
  kind: "pr" | "issue"
): Promise<RattleItem[]> {
  try {
    const res = await fetch(`${RATTLESKIN_URL}/api/items?kind=${kind}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) {
      return [];
    }
    const data = (await res.json()) as { items?: RattleItem[] };
    return data.items ?? [];
  } catch {
    return [];
  }
}
