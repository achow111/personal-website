import { cache } from "react";
import { username } from "@/data/chess";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { snapshotGame, snapshotHistory } from "@/data/snapshot";
import { loadChess } from "@/lib/chess-api";
import { createReplay } from "@/lib/replay";

export const getChessData = cache(async function getChessData() {
  try {
    const data = await loadChess(username);
    const replay = data.win && createReplay(data.win.pgn, username);
    return { ...data, replay, saved: false };
  } catch (error) {
    // Let ISR retain the last good page when a production refresh fails.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.warn("Chess.com unavailable. Using the saved chess snapshot.", error);
    return {
      saved: true,
      replay: createReplay(snapshotGame.pgn, username),
      win: { ...snapshotGame, format: "blitz" as const },
      ratings: {
        rapid: { current: 1568, peak: 1721 },
        blitz: { current: 1266, peak: 1372 },
        bullet: { current: 1340, peak: 1402 },
      },
      history: snapshotHistory,
    };
  }
});
