import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { snapshotGame } from "../data/snapshot.ts";
import { pieceFrames } from "../lib/piece-frames.ts";
import { createReplay } from "../lib/replay.ts";

test("every position and highlight agrees with the Black-oriented mockup", () => {
  const html = readFileSync(new URL("../mockups/preview.html", import.meta.url), "utf8");
  const positions = JSON.parse(html.match(/const positions=(.*)/)[1]);
  const moves = JSON.parse(html.match(/const moves=(.*)/)[1]);
  const replay = createReplay(snapshotGame.pgn, "RUZZER_POPEYES");
  assert.equal(replay.orientation, "black");
  assert.equal(replay.opponent, "subashmathews");
  assert.equal(replay.moves.length, 110);

  // FEN begins at a8. The mockup begins at h1, with Black at the bottom.
  const index = square => (Number(square[1]) - 1) * 8 + "hgfedcba".indexOf(square[0]);
  const frames = [replay.start, ...replay.moves.map(move => move.fen)];
  assert.deepEqual(frames.map(fen => fen.split(" ")[0].replaceAll("/", "")
    .replace(/\d/g, count => ".".repeat(Number(count))).split("").reverse().join("")), positions);
  assert.deepEqual(replay.moves.map(move => [index(move.from), index(move.to), move.san]), moves);
  assert.equal(replay.moves.filter(move => move.san === "O-O").length, 2);
  assert.equal(replay.moves.at(-1).san, "c1=Q");
});

test("orientation follows the player", () => {
  const replay = createReplay(snapshotGame.pgn, "SubashMathews");
  assert.equal(replay.orientation, "white");
  assert.equal(replay.opponent, "ruzzer_popeyes");
  assert.throws(() => createReplay(snapshotGame.pgn, "unknown"));
});

test("animation IDs follow the moving piece through captures, castles and promotion", () => {
  const replay = createReplay(snapshotGame.pgn, "ruzzer_popeyes");
  const frames = pieceFrames(replay);
  const at = (turn, square) => frames[turn].find(piece => piece.square === square);
  replay.moves.forEach(({ from, to }, index) => {
    const next = frames[index + 1];
    assert.equal(new Set(next.map(piece => piece.id)).size, next.length);
    assert.equal(at(index, from).id, at(index + 1, to).id);
    const captured = at(index, to);
    if (captured) assert(!next.some(piece => piece.id === captured.id));
  });
  assert.equal(at(10, "f8").id, "h8");
  assert.equal(at(11, "f1").id, "h1");
  assert.deepEqual(at(109, "c2"), { id: "c7", square: "c2", code: "bP" });
  assert.deepEqual(at(110, "c1"), { id: "c7", square: "c1", code: "bQ" });
});
