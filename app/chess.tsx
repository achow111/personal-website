import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { formats, peakIcon, username } from "@/data/chess";
import { snapshotGame, snapshotHistory } from "@/data/snapshot";
import { loadChess, type ChessData } from "@/lib/chess-api";
import { ratingTrend } from "@/lib/rating-trend";
import { createReplay } from "@/lib/replay";
import { GameViewer } from "./game-viewer";

// Embed the trusted local artwork once, including pieces absent from the final position.
const symbols = ["w", "b"].flatMap(color =>
  [..."KQRBNP"].map(type => {
    const code = color + type;
    const svg = readFileSync(join(process.cwd(), "public", "pieces", code + ".svg"), "utf8");
    return svg.replace(/^<svg[^>]*>/, `<symbol id="piece-${code}" viewBox="0 0 45 45">`)
      .replace("</svg>", "</symbol>");
  })
).join("");

async function getChessData(): Promise<ChessData> {
  try {
    return await loadChess(username);
  } catch (error) {
    // Let ISR retain the last good page when a production refresh fails.
    if (process.env.NODE_ENV !== "development") throw error;
    console.warn("Chess.com unavailable. Using the local development snapshot.", error);
    return {
      win: { ...snapshotGame, format: "blitz" },
      ratings: {
        rapid: { current: 1568, peak: 1721 },
        blitz: { current: 1266, peak: 1372 },
        bullet: { current: 1340, peak: 1402 },
      },
      history: snapshotHistory,
    };
  }
}

export async function Chess() {
  const { win, ratings, history } = await getChessData();
  return (
    <>
      <Game win={win} ratings={ratings} />
      <RatingTrends history={history} />
    </>
  );
}

function Game({ win, ratings }: Pick<ChessData, "win" | "ratings">) {
  const replay = win && createReplay(win.pgn, username);
  const format = formats.find(item => item.key === win?.format);

  return (
    <section className="game flex flex-col">
      <header className="mt-[5px] mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2>Latest win</h2>
        {win && replay && (
          <a className="game-link" href={win.url}>
            {format?.label} · vs {replay.opponent} ↗
          </a>
        )}
      </header>
      {win && replay ? (
        <>
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs dangerouslySetInnerHTML={{ __html: symbols }} />
          </svg>
          <GameViewer key={win.url} replay={replay} ending={win.ending} />
        </>
      ) : (
        <p>No completed wins yet.</p>
      )}
      <dl className="ratings mt-auto flex justify-around text-center">
        {formats.map(({ key, label, icon }) => (
          <div key={key}>
            <dt><Image src={icon} alt="" width={15} height={15} />{label}</dt>
            <dd>
              {ratings[key].current ?? "—"}
              <small><Image src={peakIcon} alt="" width={13} height={13} />Peak {ratings[key].peak ?? "—"}</small>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function RatingTrends({ history }: Pick<ChessData, "history">) {
  return (
    <section className="trends">
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
        <h2>Rating trends</h2>
        <small>Last 30 rated games each</small>
      </header>
      {formats.map(({ key, label }) => (
        <Trend key={key} label={label} samples={history[key]} />
      ))}
    </section>
  );
}

function Trend({ label, samples }: { label: string; samples: number[] }) {
  const trend = ratingTrend(samples);
  if (!trend) {
    return (
      <div className="metric">
        {label}
        <span className="subtitle col-span-full min-[391px]:col-start-2">
          {samples.length ? "One rated game" : "No rated games"}
        </span>
      </div>
    );
  }

  const { first, last, delta, points, endY, color } = trend;
  return (
    <div className="metric" title={`${first} → ${last}`}>
      {label}
      <svg
        className="h-[38px] w-full overflow-visible"
        viewBox="0 0 200 38"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${label} rating from ${first} to ${last} over ${samples.length} rated games`}
      >
        <polygon points={`0,38 ${points} 200,38`} fill={color} opacity="0.07" />
        <polyline points={points} fill="none" stroke={color} strokeLinejoin="round"
          strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        <circle cx="200" cy={endY} r="2.5" fill={color} />
      </svg>
      <small style={{ color }}>{delta > 0 && "+"}{delta} pts</small>
    </div>
  );
}
