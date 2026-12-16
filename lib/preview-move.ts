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
