import { Chess } from "chess.js";

export function createReplay(pgn: string, username: string) {
  const game = new Chess();
  game.loadPgn(pgn);
  const { White, Black } = game.getHeaders();
  const player = username.toLowerCase();
  const asWhite = White?.toLowerCase() === player;
  if (!asWhite && Black?.toLowerCase() !== player) {
    throw new Error("Player missing from PGN");
  }

  const history = game.history({ verbose: true });
  const moves = history.map(({ after, from, to, san, color }) => ({
    fen: after,
    from,
    to,
    san,
    color,
  }));

  return {
    orientation: asWhite ? "white" as const : "black" as const,
    opponent: asWhite ? Black : White,
    start: history[0]?.before ?? game.fen(),
    moves,
  };
}

export type Replay = ReturnType<typeof createReplay>;
