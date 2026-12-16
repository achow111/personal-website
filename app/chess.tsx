import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { formats, peakIcon, username } from "@/data/chess";
import { snapshotGame, snapshotHistory } from "@/data/snapshot";
import { loadChess, type ChessData } from "@/lib/chess-api";
import { ratingTrend } from "@/lib/rating-trend";
import { createReplay } from "@/lib/replay";
import { GameViewer } from "./game-viewer";
import { ExternalLinkIcon } from "./external-link-icon";

// Embed the trusted local artwork once, including pieces absent from the final position.
const symbols = ["w", "b"].flatMap(color =>
  [..."KQRBNP"].map(type => {
    const code = color + type;
    const svg = readFileSync(join(process.cwd(), "public", "pieces", code + ".svg"), "utf8");
    return svg.replace(/^<svg[^>]*>/, `<symbol id="piece-${code}" viewBox="0 0 45 45">`)
      .replace("</svg>", "</symbol>");
  })
).join("");

async function getChessData() {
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
}

export async function Chess() {
  const { history, ...game } = await getChessData();
  return (
    <>
      <Game {...game} />
      <RatingTrends history={history} saved={game.saved} />
    </>
  );
}

function Game({ win, ratings, replay, saved }: Omit<Awaited<ReturnType<typeof getChessData>>, "history">) {
  const format = formats.find(item => item.key === win?.format);

  return (
    <section className="game flex flex-col">
      <header className="mt-[5px] mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="game-heading">
          <h2>{saved ? "Featured win" : "Latest win"}</h2>
          {format && replay && (
            <span className="game-format">
              <Image src={format.icon} alt="" width={15} height={15} />
              {format.label}
            </span>
          )}
        </div>
        {win && replay && (
          <a className="game-link" href={win.url}>
            <span>vs</span> {replay.opponent}&nbsp;<ExternalLinkIcon />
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
              <small title="Peak rating">
                <Image src={peakIcon} alt="Peak rating" width={13} height={13} />
                {ratings[key].peak ?? "—"}
              </small>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function RatingTrends({ history, saved }: Pick<ChessData, "history"> & { saved: boolean }) {
  return (
    <section className="trends">
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
        <h2>Rating trends</h2>
        <small>{saved ? "Saved ratings" : <>Last 30 <span className="sr-only">rated </span>games per format</>}</small>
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
      <small style={{ color }}>{delta > 0 && "+"}{delta}<span className="sr-only"> points</span></small>
    </div>
  );
}
