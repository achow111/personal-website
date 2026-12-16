import assert from "node:assert/strict";
import test from "node:test";
import { snapshotGame } from "../data/snapshot.ts";
import { createReplay } from "../lib/replay.ts";
import { previewMove } from "../lib/preview-move.ts";

test("a sparse win uses a real earlier tactic by the winning player", () => {
  const replay = createReplay(snapshotGame.pgn, "ruzzer_popeyes");
  const move = previewMove(replay);
  assert.ok(replay.moves.includes(move));
  assert.notEqual(move, replay.moves.at(-1));
  assert.equal(move.color, "b");
  assert.match(move.san, /[x+]/);
  assert.ok(move.fen.split(" ")[0].match(/[a-z]/gi).length >= 14);
});

test("keep a sparse checkmate and a full final position", () => {
  const replay = createReplay(snapshotGame.pgn, "ruzzer_popeyes");
  const mate = { ...replay.moves.at(-1), san: "Qb2#" };
  assert.equal(previewMove({ ...replay, moves: [...replay.moves, mate] }), mate);
  assert.equal(previewMove({ ...replay, moves: replay.moves.slice(0, 10) }), replay.moves[9]);
});
