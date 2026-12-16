import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { Chess } from "chess.js";
import { getChessData } from "@/lib/chess-data";
import type { Replay } from "@/lib/replay";
import { previewMove } from "@/lib/preview-move";

const template = join(process.cwd(), "app/social-preview.png/template.png");
const pieces = new Map<string, string>();
for (const color of ["w", "b"]) {
  for (const type of "KQRBNP") {
    const code = color + type;
    const svg = readFileSync(join(process.cwd(), "public/pieces", code + ".svg"), "utf8");
    pieces.set(code, svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>")));
  }
}

function boardImage(replay: Replay) {
  const move = previewMove(replay);
  const board = new Chess(move?.fen ?? replay.start).board().flat();
  if (replay.orientation === "black") board.reverse();

  // Draw at twice the template resolution so adjacent squares share pixel edges.
  const cells = board.map((piece, i) => {
    const x = i % 8;
    const y = Math.floor(i / 8);
    const file = replay.orientation === "black" ? 7 - x : x;
    const rank = replay.orientation === "black" ? y + 1 : 8 - y;
    const square = "abcdefgh"[file] + rank;
    const dark = (x + y) % 2;
    const highlight = move?.from === square || move?.to === square;
    const fill = highlight ? (dark ? "#bdbe70" : "#e6d48c") : (dark ? "#91a38a" : "#efe9d9");
    const art = piece ? pieces.get(piece.color + piece.type.toUpperCase()) : "";
    return `<g transform="translate(${x * 115} ${y * 115})">
      <rect width="115" height="115" fill="${fill}"/>
      <g transform="translate(6.875 6.875) scale(2.25)">${art}</g>
    </g>`;
  });
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="920" height="920">
    <clipPath id="board"><rect width="920" height="920" rx="20"/></clipPath>
    <g clip-path="url(#board)">${cells.join("")}</g></svg>`);
}

export async function GET() {
  // Cache by the game-specific URL at the CDN. A separate ISR timer could
  // otherwise serve the previous game the first time a new URL is scraped.
  const { replay } = await getChessData().catch(error => {
    console.warn("Chess data unavailable for preview", error);
    return { replay: null };
  });
  const image = sharp(template);
  if (replay) {
    const board = await sharp(boardImage(replay)).resize(460).png().toBuffer();
    image.composite([{ input: board, left: 664, top: 85 }]);
  }
  const png = await image.png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": replay ? "public, max-age=300, s-maxage=43200" : "no-store",
    },
  });
}
