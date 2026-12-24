"use client";

import {
  ExternalLink,
  FolderGit2,
  GitFork,
  Loader2,
  Plus,
  Star,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { LangSelect } from "@/components/rattle/lang-select";
import { RepoActions } from "@/components/rattle/repo-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  type RattleLang,
  useRattleLang,
  useRattleTranslate,
} from "@/hooks/use-rattle-translate";
import type { RattleOverview, RattleProject } from "@/lib/rattleskin";

const LEADING_AT = /^@/;
const WEB_URL = /^https?:\/\//i;

const CATEGORIES = [
  "Verified Systems",
  "Parsers & Codecs",
  "Agent Tooling",
  "Toolchain",
  "Proof Libraries",
  "Compilers & VMs",
] as const;

const BOUNDARIES = [
  "Verified to x86",
  "AnTT Kernel Checked",
  "Spec Check Only",
  "Unproved / Utility",
] as const;

function proofPrefix(boundary: string): string {
  if (boundary === "Verified to x86") {
    return "◈◈◈";
  }
  if (boundary === "AnTT Kernel Checked") {
    return "◈◈";
  }
  if (boundary === "Spec Check Only") {
    return "◈";
  }
  return "◇";
}

function RepoStats({
  project,
  lang,
}: {
  project: RattleProject;
  lang: RattleLang;
}) {
  const { stars, forks, language } = project;
  if (typeof stars !== "number" && typeof forks !== "number" && !language) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2 font-mono text-xs">
      {typeof stars === "number" ? (
        <Badge variant="secondary">
          <Star aria-hidden="true" className="size-3 text-primary" />
          {stars.toLocaleString(lang)}
          <span className="sr-only"> stars</span>
        </Badge>
      ) : null}
      {typeof forks === "number" ? (
        <Badge variant="secondary">
          <GitFork aria-hidden="true" className="size-3" />
          {forks.toLocaleString(lang)}
          <span className="sr-only"> forks</span>
        </Badge>
      ) : null}
      {language ? <Badge variant="outline">{language}</Badge> : null}
    </div>
  );
}

export function ProjectsView({
  initialProjects,
}: {
  initialProjects: RattleProject[] | null;
}) {
  const [directory, setDirectory] = useState(initialProjects);
  const [loadFailed, setLoadFailed] = useState(initialProjects === null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [proofBoundary, setProofBoundary] = useState<string>(BOUNDARIES[0]);
  const [proofNotes, setProofNotes] = useState("");
  const [authorHandle, setAuthorHandle] = useState("");
  const { lang, setLang } = useRattleLang();
  const projects = useMemo(
    () =>
      (directory ?? []).toSorted(
        (a, b) =>
          (b.stars ?? -1) - (a.stars ?? -1) || a.name.localeCompare(b.name)
      ),
    [directory]
  );
  const projTexts = useMemo(
    () => projects.flatMap((p) => [p.tagline, p.description, p.proof_notes]),
    [projects]
  );
  const tr = useRattleTranslate(projTexts, lang);

  async function refresh() {
    try {
      const res = await fetch("/api/rattle/overview", { cache: "no-store" });
      if (!res.ok) {
        setLoadFailed(true);
        return;
      }
      const { projects: updated } = (await res.json()) as RattleOverview;
      setDirectory(updated);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/rattle/projects", {
        body: JSON.stringify({
          also_watch: "true",
          author_handle: authorHandle.trim() || undefined,
          category,
          description: description.trim(),
          name: name.trim(),
          proof_boundary: proofBoundary,
          proof_notes: proofNotes.trim() || undefined,
          repo_url: repoUrl.trim(),
          tagline: tagline.trim(),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "Could not add project");
        return;
      }
      setName("");
      setTagline("");
      setRepoUrl("");
      setDescription("");
      setProofNotes("");
      setShowForm(false);
      toast.success("Project added to Rattleskin!");
      await refresh();
    } catch {
      toast.error("Failed to submit project");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-normal font-serif text-3xl text-foreground">
            Projects &amp; Repos
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Explore community projects, proof boundaries, and the repositories
            watched for pull requests, issues, and digests.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LangSelect lang={lang} onChange={setLang} />
          {showForm ? (
            <Button
              onClick={() => setShowForm(false)}
              size="sm"
              variant="ghost"
            >
              Cancel
            </Button>
          ) : (
            <Button onClick={() => setShowForm(true)} size="sm">
              <Plus className="size-4" />
              Add Project
            </Button>
          )}
        </div>
      </div>

      {showForm ? (
        <Card>
          <CardHeader>
            <CardTitle className="font-normal font-serif text-2xl">
              Submit a Rattle Project
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="proj-name">Project Name</Label>
                <Input
                  id="proj-name"
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. rattle-lz4"
                  required
                  value={name}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="proj-tagline">One-Line Tagline</Label>
                <Input
                  id="proj-tagline"
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Verified LZ4 decompressor compiled to x86-64"
                  required
                  value={tagline}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="proj-url">Repository URL</Label>
                <Input
                  id="proj-url"
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/you/rattle-lz4"
                  required
                  type="url"
                  value={repoUrl}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="proj-category">Category</Label>
                <select
                  className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-sm"
                  id="proj-category"
                  onChange={(e) => setCategory(e.target.value)}
                  value={category}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="proj-boundary">Proof Boundary</Label>
                <select
                  className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-sm"
                  id="proj-boundary"
                  onChange={(e) => setProofBoundary(e.target.value)}
                  value={proofBoundary}
                >
                  {BOUNDARIES.map((b) => (
                    <option key={b} value={b}>
                      {proofPrefix(b)} {b}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="proj-author">Author / GitHub Handle</Label>
                <Input
                  id="proj-author"
                  onChange={(e) => setAuthorHandle(e.target.value)}
                  placeholder="@handle"
                  value={authorHandle}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="proj-desc">Description</Label>
                <Textarea
                  id="proj-desc"
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does it do and what properties are proved?"
                  required
                  rows={3}
                  value={description}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="proj-trust">
                  Proof / Trust Boundary Notes (optional)
                </Label>
                <Input
                  id="proj-trust"
                  onChange={(e) => setProofNotes(e.target.value)}
                  placeholder="Any FFI axioms, admitted lemmas, or unchecked assumptions"
                  value={proofNotes}
                />
              </div>
              <div className="md:col-span-2">
                <Button disabled={submitting} type="submit">
                  {submitting ? (
                    <Loader2 className="mr-2 size-4 motion-safe:animate-spin" />
                  ) : null}
                  Publish Project
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <RepoActions onRefresh={refresh} />

      {loadFailed ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-muted-foreground text-sm" role="status">
            Could not refresh projects and repositories.
          </p>
          <Button onClick={refresh} size="sm" variant="outline">
            Retry
          </Button>
        </div>
      ) : null}

      {directory?.length === 0 ? (
        <div className="space-y-2 rounded-md border p-6">
          <FolderGit2 className="size-5 text-muted-foreground" />
          <h2 className="font-medium">No projects or repos yet</h2>
          <p className="text-muted-foreground text-sm">
            Add a project or watch a GitHub repository to start the directory.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((proj) => (
          <Card
            className={
              proj.proof_boundary === "Verified to x86" ? "scale-corner" : ""
            }
            key={proj.id}
          >
            <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <Badge
                    className="font-mono text-[11px]"
                    variant={
                      proj.proof_boundary === "Verified to x86"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {proofPrefix(proj.proof_boundary)} {proj.proof_boundary}
                  </Badge>
                  {proj.category ? (
                    <Badge className="font-mono text-[11px]" variant="outline">
                      {proj.category}
                    </Badge>
                  ) : null}
                  {proj.repo_full_name ? (
                    <Badge variant="outline">Watched</Badge>
                  ) : null}
                </div>
                <CardTitle className="break-words font-normal font-serif text-2xl">
                  {proj.name}
                </CardTitle>
                {proj.tagline ? (
                  <p className="mt-0.5 text-foreground/80 text-xs">
                    {tr(proj.tagline)}
                  </p>
                ) : null}
              </div>
              {WEB_URL.test(proj.repo_url) ? (
                <Link
                  className="inline-flex shrink-0 items-center gap-1 rounded border border-border px-2 py-1 font-mono text-xs hover:border-primary/60"
                  href={proj.repo_url}
                  rel="noreferrer"
                  target="_blank"
                >
                  Repo
                  <ExternalLink className="size-3" />
                </Link>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-muted-foreground text-sm leading-relaxed">
                {tr(proj.description)}
              </p>
              {proj.proof_notes ? (
                <p className="font-mono text-muted-foreground text-xs">
                  TCB: {tr(proj.proof_notes)}
                </p>
              ) : null}
              {proj.author_handle ? (
                <p className="font-mono text-primary text-xs">
                  @{proj.author_handle.replace(LEADING_AT, "")}
                </p>
              ) : null}
              <RepoStats lang={lang} project={proj} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
