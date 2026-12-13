import { fenStringToPositionObject } from "react-chessboard";
import type { Replay } from "./replay";

type Piece = { id: string; square: string; code: string };

// A piece keeps its original ID across moves, captures, and promotion.
// FEN determines which pieces exist, including after en passant.
export function pieceFrames(replay: Replay) {
  const frames: Piece[][] = [];
  const ids = new Map<string, string>();

  function frame(fen: string) {
    const position = fenStringToPositionObject(fen, 8, 8);
    return Object.entries(position).map(([square, piece]) => ({
      id: ids.get(square) ?? square,
      square,
      code: piece.pieceType,
    }));
  }

  function relocate(from: string, to: string) {
    ids.set(to, ids.get(from) ?? from);
    ids.delete(from);
  }

  frames.push(frame(replay.start));
  for (const move of replay.moves) {
    relocate(move.from, move.to);
    // The PGN records castling as a king move. Move the rook with it.
    if (move.san.startsWith("O-O")) {
      const rank = move.from[1];
      const short = move.to[0] === "g";
      relocate((short ? "h" : "a") + rank, (short ? "f" : "d") + rank);
    }
    frames.push(frame(move.fen));
  }
  return frames;
}
