"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import type { Replay } from "@/lib/replay";
import { NavigationArrow } from "./navigation-arrow";
import { ReplayPieces } from "./replay-pieces";

const controls = [
  { key: "Home", label: "First position", direction: -1, jump: true },
  { key: "ArrowLeft", label: "Previous move", direction: -1, jump: false },
  { key: "ArrowRight", label: "Next move", direction: 1, jump: false },
  { key: "End", label: "Final position", direction: 1, jump: true },
] as const;

function highlight(square: string) {
  const dark = (square.charCodeAt(0) + Number(square[1])) % 2 === 0;
  return { backgroundColor: dark ? "#bdbe70" : "#e6d48c" };
}

export function GameViewer({ replay, ending }: { replay: Replay; ending: string }) {
  const last = replay.moves.length;
  const [{ turn, jump }, setPosition] = useState({ turn: last, jump: 0 });
  const [reduced, setReduced] = useState(false);
  const touch = useRef<React.Touch | null>(null);
  const move = replay.moves[turn - 1];

  const step = useCallback((direction: number, toEdge = false) => {
    setPosition(current => {
      const next = toEdge
        ? (direction < 0 ? 0 : last)
        : Math.max(0, Math.min(last, current.turn + direction));
      if (next === current.turn) return current;
      return { turn: next, jump: current.jump + (toEdge ? 1 : 0) };
    });
  }, [last]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updateMotion() {
      setReduced(preference.matches);
    }
    updateMotion();
    preference.addEventListener("change", updateMotion);
    return () => {
      preference.removeEventListener("change", updateMotion);
    };
  }, []);

  function onKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const control = controls.find(item => item.key === event.key);
    if (!control) return;
    event.preventDefault();
    // Keep keyboard control when a jump disables the focused playback button.
    if (event.currentTarget !== event.target) {
      event.currentTarget.closest(".game")?.querySelector<HTMLElement>(".board")?.focus({ preventScroll: true });
    }
    step(control.direction, control.jump);
  }

  const description = move
    ? `Move ${Math.ceil(turn / 2)}, ${move.color === "w" ? "White" : "Black"} ${move.san}`
    : "Starting position";

  return (
    <>
      <div
        className="board overflow-hidden rounded"
        role="img"
        tabIndex={0}
        onKeyDown={onKey}
        aria-keyshortcuts="ArrowLeft ArrowRight Home End"
        aria-label={`${description}, ${replay.orientation} at bottom${turn === last ? ", " + ending : ""}`}
        aria-live="polite"
        onTouchStart={event => {
          touch.current = event.touches.length === 1 ? event.touches[0] : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const end = event.changedTouches[0];
          const dx = end.clientX - start.clientX;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
            step(dx < 0 ? 1 : -1);
          }
        }}
      >
        <div inert className="relative">
          <Chessboard options={{
            id: "replay",
            position: "8/8/8/8/8/8/8/8",
            boardOrientation: replay.orientation,
            showNotation: false,
            allowDragging: false,
            allowDrawingArrows: false,
            showAnimations: false,
            darkSquareStyle: { backgroundColor: "#91a38a" },
            lightSquareStyle: { backgroundColor: "#efe9d9" },
            squareStyles: move ? {
              [move.from]: highlight(move.from),
              [move.to]: highlight(move.to),
            } : {},
          }} />
          <ReplayPieces replay={replay} turn={turn} jump={jump} reduced={reduced} />
        </div>
      </div>
      <div className="arrows flex justify-center gap-2" role="group" onKeyDown={onKey} aria-label="Game playback">
        {controls.map(control => (
          <button
            key={control.key}
            type="button"
            onClick={() => step(control.direction, control.jump)}
            disabled={control.direction < 0 ? turn === 0 : turn === last}
            aria-keyshortcuts={control.key}
            aria-label={control.label}
            title={`${control.label} (${control.key})`}
          >
            <NavigationArrow direction={control.direction} jump={control.jump} />
          </button>
        ))}
      </div>
    </>
  );
}
