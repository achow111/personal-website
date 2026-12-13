type Format = "rapid" | "blitz" | "bullet";
type Player = { username: string; result: string; rating: number };
type Game = {
  url: string;
  pgn: string;
  rules: string;
  time_class: string;
  rated: boolean;
  end_time: number;
  white: Player;
  black: Player;
};
type Stats = Partial<Record<`chess_${Format}`, {
  last: { rating: number };
  best?: { rating: number };
}>>;
type Win = { url: string; pgn: string; format: Format; ending: string };
export type ChessData = {
  win: Win | null;
  ratings: Record<Format, { current?: number; peak?: number }>;
  history: Record<Format, number[]>;
};

const refresh = 43200;
const userAgent = "AaronChowPortfolio/1.0 (+https://github.com/achow111)";

export async function loadChess(username: string, request = fetch): Promise<ChessData> {
  const name = username.toLowerCase();
  const base = `https://api.chess.com/pub/player/${encodeURIComponent(name)}`;
  const signal = AbortSignal.timeout(20000);

  async function read<T>(path: string, revalidate = refresh): Promise<T> {
    const response = await request(base + path, {
      headers: { "User-Agent": userAgent },
      next: { revalidate },
      signal,
    });
    if (!response.ok) throw new Error(`Chess.com ${path}: HTTP ${response.status}`);
    return response.json();
  }

  const stats = await read<Stats>("/stats");
  function rating(format: Format) {
    const stat = stats[`chess_${format}`];
    if (!stat) return {};
    const current = stat.last.rating;
    const peak = stat.best?.rating;
    if (!Number.isFinite(current) || (peak !== undefined && !Number.isFinite(peak))) {
      throw new Error(`Invalid ${format} ratings`);
    }
    return { current, peak };
  }
  const ratings = { rapid: rating("rapid"), blitz: rating("blitz"), bullet: rating("bullet") };
  const history: ChessData["history"] = { rapid: [], blitz: [], bullet: [] };
  let win: Win | null = null;

  const { archives } = await read<{ archives: string[] }>("/games/archives");
  if (!Array.isArray(archives)) throw new Error("Invalid archive list");
  const now = new Date();
  const previousMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))
    .toISOString().slice(0, 7).replace("-", "/");

  // Chess.com groups completed games by month. Read one month at a time.
  for (const url of [...new Set(archives)].sort().reverse()) {
    const month = url.slice(-7);
    if (!/^\d{4}\/\d{2}$/.test(month) || url.toLowerCase() !== base + "/games/" + month) {
      throw new Error("Unexpected archive URL");
    }
    const { games } = await read<{ games: Game[] }>(
      "/games/" + month, month < previousMonth ? 30 * 86400 : refresh,
    );
    if (!Array.isArray(games)) throw new Error("Invalid monthly archive");
    for (const game of games.sort((a, b) => b.end_time - a.end_time)) {
      const format = game.time_class;
      if (game.rules !== "chess") continue;
      if (format !== "rapid" && format !== "blitz" && format !== "bullet") continue;
      const white = game.white.username.toLowerCase() === name;
      if (!white && game.black.username.toLowerCase() !== name) continue;
      const player = white ? game.white : game.black;
      const opponent = white ? game.black : game.white;

      if (!win && player.result === "win") {
        if (!game.pgn || !/^https:\/\/www\.chess\.com\/game\//.test(game.url)) {
          throw new Error("Incomplete winning game");
        }
        const loser = white ? "Black" : "White";
        const endings: Record<string, string> = {
          resigned: "resigned", timeout: "ran out of time", checkmated: "was checkmated",
          abandoned: "abandoned the game",
        };
        win = {
          url: game.url, pgn: game.pgn, format,
          ending: `${loser} ${endings[opponent.result] ?? "lost"}`,
        };
      }
      if (game.rated && Number.isFinite(player.rating) && history[format].length < 30) {
        history[format].push(player.rating);
      }
    }
    if (win && Object.values(history).every(samples => samples.length === 30)) break;
  }

  for (const samples of Object.values(history)) samples.reverse();
  return { win, ratings, history };
}
