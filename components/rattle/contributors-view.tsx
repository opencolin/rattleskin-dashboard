"use client";

import { Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { RattleLeaderboard } from "@/lib/rattleskin";

const LEADING_AT = /^@/;
const number = new Intl.NumberFormat("en");

export function ContributorsView({
  leaderboard,
}: {
  leaderboard: RattleLeaderboard | null;
}) {
  const [search, setSearch] = useState("");
  const contributors = useMemo(() => {
    const query = search.trim().replace(LEADING_AT, "").toLowerCase();
    return (
      leaderboard?.contributors.filter((person) =>
        person.name.toLowerCase().includes(query)
      ) ?? []
    );
  }, [leaderboard, search]);
  const coverage = leaderboard?.coverage;
  const partial =
    coverage &&
    (coverage.synced < coverage.watched ||
      coverage.activitySynced < coverage.watched);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-normal font-serif text-3xl text-foreground">
          Contributors
        </h1>
        <p className="mt-1 text-muted-foreground text-sm">
          One point per commit, issue opened, or pull request opened across
          watched public repositories. Project credits alone do not earn points.
        </p>
      </div>

      {partial ? (
        <p className="rounded-md border bg-muted/40 p-3 text-muted-foreground text-sm">
          {leaderboard?.refreshing
            ? "Sync in progress."
            : "Rankings may be incomplete."}{" "}
          Commits from {number.format(coverage.synced)} of{" "}
          {number.format(coverage.watched)} repos; issues and PRs from{" "}
          {number.format(coverage.activitySynced)} of{" "}
          {number.format(coverage.watched)}.
        </p>
      ) : null}

      {leaderboard && leaderboard.contributors.length > 0 ? (
        <Input
          aria-label="Search by GitHub handle"
          className="max-w-xs"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by GitHub handle"
          type="search"
          value={search}
        />
      ) : null}

      {contributors.length > 0 ? (
        <Card className="py-2">
          <CardContent>
            <Table aria-label="GitHub contributor leaderboard">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Rank</TableHead>
                  <TableHead scope="col">Contributor</TableHead>
                  <TableHead
                    className="hidden text-right sm:table-cell"
                    scope="col"
                  >
                    Commits
                  </TableHead>
                  <TableHead
                    className="hidden text-right sm:table-cell"
                    scope="col"
                  >
                    Issues
                  </TableHead>
                  <TableHead
                    className="hidden text-right sm:table-cell"
                    scope="col"
                  >
                    PRs
                  </TableHead>
                  <TableHead className="text-right" scope="col">
                    Points
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contributors.map((person) => (
                  <TableRow className="font-mono" key={person.name}>
                    <TableCell className="text-muted-foreground">
                      {person.rank ?? (
                        <>
                          <span aria-hidden="true">—</span>
                          <span className="sr-only">Unranked</span>
                        </>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      <Link
                        className="break-all font-medium hover:underline"
                        href={`https://github.com/${encodeURIComponent(person.name)}`}
                        rel="noreferrer"
                        target="_blank"
                      >
                        @{person.name}
                      </Link>
                      <p className="mt-1 text-muted-foreground text-xs sm:hidden">
                        Commits {number.format(person.commits)} · Issues{" "}
                        {number.format(person.issues)} · PRs{" "}
                        {number.format(person.pullRequests)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden text-right sm:table-cell">
                      {number.format(person.commits)}
                    </TableCell>
                    <TableCell className="hidden text-right sm:table-cell">
                      {number.format(person.issues)}
                    </TableCell>
                    <TableCell className="hidden text-right sm:table-cell">
                      {number.format(person.pullRequests)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {number.format(person.score)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2 rounded-md border p-6">
          <Users className="size-5 text-muted-foreground" />
          <h2 className="font-medium">
            {leaderboard
              ? "No contributors to show"
              : "Leaderboard unavailable"}
          </h2>
          <p className="text-muted-foreground text-sm">
            {leaderboard
              ? "No contributors match this view."
              : "Rattleskin contributor data could not be loaded. Try again in a moment."}
          </p>
        </div>
      )}
    </div>
  );
}
