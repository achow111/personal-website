import type { Replay } from "./replay";

function fullBoard(fen: string) {
  return (fen.split(" ")[0].match(/[a-z]/gi)?.length ?? 0) >= 14;
}

export function previewMove(replay: Replay) {
  const last = replay.moves.at(-1);
  if (!last || last.san.endsWith("#") || fullBoard(last.fen)) return last;

  // For sparse endgames, show the player's last check or capture on a fuller board.
  const player = replay.orientation === "white" ? "w" : "b";
  return replay.moves.findLast(move =>
    move.color === player && /[x+]/.test(move.san) && fullBoard(move.fen)
  ) ?? last;
}

// Carry the exact board across requests. Chess.com caches can differ by region.
export function previewPosition(replay: Replay) {
  const move = previewMove(replay);
  const placement = (move?.fen ?? replay.start).split(" ")[0];
  const highlights = move ? move.from + move.to : "";
  return Buffer.from(placement + ":" + replay.orientation + ":" + highlights).toString("base64url");
}

export function readPosition(value: string) {
  if (value.length > 128) return null;
  const decoded = Buffer.from(value, "base64url").toString();
  const match = /^([prnbqkPRNBQK1-8/]{15,71}):(white|black):((?:[a-h][1-8]){2}|)$/.exec(decoded);
  if (!match) return null;
  const [, placement, orientation, highlights] = match;
  const rows = placement.split("/");
  if (rows.length !== 8 || rows.some(row =>
    row.replace(/[1-8]/g, n => ".".repeat(Number(n))).length !== 8
  )) return null;
  return { placement, orientation, from: highlights.slice(0, 2), to: highlights.slice(2) };
}
