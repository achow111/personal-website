import assert from "node:assert/strict";
import test from "node:test";
import { loadChess } from "../lib/chess-api.ts";

const base = "https://api.chess.com/pub/player/aaron";
const month = base + "/games/2025/09";
const stats = { chess_blitz: { last: { rating: 1555 }, best: { rating: 1610 } } };

function game(time, overrides = {}) {
  return {
    url: "https://www.chess.com/game/live/" + time,
    pgn: '[White "Aaron"]\n[Black "Other"]\n\n1. d4 1-0',
    rules: "chess", time_class: "blitz", rated: true, end_time: time,
    white: { username: "Aaron", result: "win", rating: 1400 + time },
    black: { username: "Other", result: "timeout", rating: 1800 },
    ...overrides,
  };
}

function api(months, calls = []) {
  const data = {
    [base + "/stats"]: stats,
    [base + "/games/archives"]: { archives: Object.keys(months) },
    ...months,
  };
  let busy = false;
  return async (url, options) => {
    assert(!busy, "requests must be serial");
    busy = true;
    await Promise.resolve();
    busy = false;
    calls.push([url, options.next.revalidate]);
    return Response.json(data[url]);
  };
}

test("selects by end time, filters variants, and separates wins from rated history", async () => {
  const games = [
    game(5, { rated: false }),
    game(3),
    game(7, { time_class: "daily" }),
    game(8, { rules: "chess960" }),
    game(6, { white: { username: "Other", result: "win", rating: 1900 },
      black: { username: "AARON", result: "resigned", rating: 1234 } }),
    game(4, { time_class: "rapid" }),
  ];
  const result = await loadChess("AaRon", api({ [month]: { games } }));
  assert.equal(result.win.url, game(5).url);
  assert.equal(result.win.ending, "Black ran out of time");
  assert.deepEqual(result.ratings.blitz, { current: 1555, peak: 1610 });
  assert.deepEqual(result.history, { rapid: [1404], blitz: [1403, 1234], bullet: [] });
});

test("handles Black wins, checkmates and resignations", async () => {
  for (const [result, ending] of [["checkmated", "White was checkmated"], ["resigned", "White resigned"]]) {
    const games = [game(9, {
      white: { username: "Other", result, rating: 899 },
      black: { username: "aaron", result: "win", rating: 900 },
    })];
    const data = await loadChess("aaron", api({ [month]: { games } }));
    assert.equal(data.win.ending, ending);
    assert.deepEqual(data.history.blitz, [900]);
  }
});

test("fetches newest months first and stops at 30 samples per format", async () => {
  const batch = (start, length) => ["rapid", "blitz", "bullet"].flatMap(time_class =>
    Array.from({ length }, (_, i) => game(start + i, { time_class })));
  const calls = [];
  const previous = base + "/games/2025/08";
  const result = await loadChess("aaron", api({
    [month]: { games: batch(21, 15) },
    [base + "/games/2024/01"]: { games: [] },
    [previous]: { games: batch(1, 20) },
  }, calls));
  assert.deepEqual(calls.map(([url]) => url), [base + "/stats", base + "/games/archives", month, previous]);
  assert.equal(calls[0][1], 43200);
  for (const ratings of Object.values(result.history)) {
    assert.deepEqual(ratings, Array.from({ length: 30 }, (_, i) => 1406 + i));
  }
});

test("no games is valid, but failed refreshes must reject so ISR keeps the page", async () => {
  assert.equal((await loadChess("aaron", api({}))).win, null);
  for (const status of [429, 503]) {
    const request = api({ [month]: {} });
    await assert.rejects(loadChess("aaron", (url, options) =>
      url === month ? new Response(null, { status }) : request(url, options)), new RegExp(String(status)));
  }
});
