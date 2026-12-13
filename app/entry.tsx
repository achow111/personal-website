"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useAnimate } from "motion/react-mini";

type EntryProps = {
  logo: string;
  name: string;
  subtitle: string;
  dates?: string;
  children: ReactNode;
};

export function Entry({ logo, name, subtitle, dates, children }: EntryProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [row, animate] = useAnimate<HTMLLIElement>();

  const show = useCallback((expanded: boolean) => {
    if (expanded === open) return;
    setOpen(expanded);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    animate("img", {
      transform: expanded ? "rotate(-5deg) scale(1.1)" : "rotate(0deg) scale(1)",
    }, { duration: reduced ? 0 : 0.22, ease: "easeOut" });
  }, [animate, open]);

  // Hover can open a row even when keyboard focus is elsewhere.
  useEffect(() => {
    if (!open) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (row.current.contains(document.activeElement)) button.current?.focus();
      show(false);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open, row, show]);

  return (
    <li
      ref={row}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !row.current.matches(":has(:focus-visible)")) {
          show(false);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) show(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className="entry flex w-full cursor-pointer items-center py-2 text-left"
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) show(true);
        }}
        onClick={(event) => {
          const mouse = event.detail > 0 && (event.nativeEvent as PointerEvent).pointerType === "mouse";
          show(mouse || !open);
        }}
      >
        <Image src={logo} alt="" width={30} height={30}
          className="size-[30px] shrink-0 rounded-[5px] object-contain" />
        <span>
          {name}
          <span className="subtitle block">{subtitle}</span>
        </span>
        {dates && <small className="ml-auto max-w-[40%] text-right">{dates}</small>}
      </button>
      <div id={panelId} className="details" inert={!open} aria-hidden={!open}>
        <div>{children}</div>
      </div>
    </li>
  );
}
