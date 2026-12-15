import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { pieceFrames } from "@/lib/piece-frames";
import type { Replay } from "@/lib/replay";

type Props = {
  replay: Replay;
  turn: number;
  jump: number;
  reduced: boolean;
};

export function ReplayPieces({ replay, turn, jump, reduced }: Props) {
  const frames = useMemo(() => pieceFrames(replay), [replay]);
  const black = replay.orientation === "black";
  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: reduced ? 0 : 0.14 },
  };

  return (
    <AnimatePresence initial={false}>
      {/* A jump replaces the whole layer so pieces never fly across the board. */}
      <motion.div key={jump} className="absolute inset-0" {...fade}>
        <AnimatePresence initial={false}>
          {frames[turn].map(({ id, square, code }) => {
            const file = square.charCodeAt(0) - 97;
            const rank = Number(square[1]) - 1;
            const x = black ? 7 - file : file;
            const y = black ? rank : 7 - rank;
            return (
              <motion.div
                key={id}
                data-location={square}
                className="absolute left-0 top-0 size-[12.5%]"
                initial={{ x: x * 100 + "%", y: y * 100 + "%", opacity: 0 }}
                animate={{ x: x * 100 + "%", y: y * 100 + "%", opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.2,
                  ease: "easeOut",
                  opacity: fade.transition,
                }}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={code}
                    data-piece={code}
                    className="absolute inset-0 grid place-items-center"
                    {...fade}
                  >
                    <svg className="size-[89%]" aria-hidden="true">
                      <use href={`#piece-${code}`} />
                    </svg>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
