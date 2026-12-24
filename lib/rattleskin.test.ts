import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { fetchRattleContributors, RATTLESKIN_URL } from "./rattleskin";

afterEach(() => {
  mock.restore();
});

test("loads captured leaderboard data without changing ranks or coverage", async () => {
  const ranked = {
    commits: 4,
    issues: 2,
    name: "rattle-dev",
    pullRequests: 1,
    rank: 1,
    score: 7,
  };
  const creditOnly = {
    commits: 0,
    issues: 0,
    name: "listed-builder",
    pullRequests: 0,
    rank: null,
    score: 0,
  };
  const leaderboard = {
    contributors: [ranked, creditOnly],
    coverage: { activitySynced: 1, synced: 2, watched: 3 },
    refreshing: true,
  };
  const upstream = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ ...leaderboard, contributorRepos: {}, projects: [] })
  );

  expect(await fetchRattleContributors()).toEqual(leaderboard);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    `${RATTLESKIN_URL}/api/contributors`
  );
});

test("distinguishes an empty leaderboard from an unavailable leaderboard", async () => {
  const empty = {
    contributors: [],
    coverage: { activitySynced: 0, synced: 0, watched: 0 },
    refreshing: false,
  };
  spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json(empty))
    .mockResolvedValueOnce(Response.json({ contributors: [] }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockRejectedValueOnce(new Error("Upstream unavailable"));

  expect(await fetchRattleContributors()).toEqual(empty);
  expect(await fetchRattleContributors()).toBeNull();
  expect(await fetchRattleContributors()).toBeNull();
  expect(await fetchRattleContributors()).toBeNull();
});
