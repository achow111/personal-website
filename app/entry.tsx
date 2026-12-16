"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";

type EntryProps = {
  logo: string;
  name: string;
  subtitle: string;
  website?: string;
  dates?: string;
  event?: string;
  headerActions?: ReactNode;
  children: ReactNode;
};

const Selection = createContext<{
  active: string | null;
  select: (id: string | null) => void;
} | null>(null);

export function EntryProvider({ children }: { children: ReactNode }) {
  const [active, select] = useState<string | null>(null);
  useEffect(() => {
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    function showThumb(event: Event) {
      const target = event.target === document ? document.documentElement : event.target;
      if (!(target instanceof Element) || !target.matches("html, .entry-detail, .entry-detail article")) return;
      if (!timers.has(target)) target.setAttribute("data-scrolling", "");
      clearTimeout(timers.get(target));
      timers.set(target, setTimeout(() => {
        target.removeAttribute("data-scrolling");
        timers.delete(target);
      }, 700));
    }
    document.addEventListener("scroll", showThumb, true);
    return () => {
      document.removeEventListener("scroll", showThumb, true);
      timers.forEach((timer, target) => {
        clearTimeout(timer);
        target.removeAttribute("data-scrolling");
      });
    };
  }, []);

  return <Selection.Provider value={{ active, select }}>{children}</Selection.Provider>;
}

function Logo({ src, size }: { src: string; size: 30 | 42 }) {
  const className = size === 30 ? "size-[30px] shrink-0 rounded-[5px]" : "size-[42px] shrink-0 rounded-[8px]";
  if (src === "/logos/ffh.png") {
    return <span aria-hidden="true" className={className + " entry-logo ffh-logo"} />;
  }
  return <Image src={src} alt="" width={size} height={size}
    className={className + " entry-logo object-contain"} />;
}

export function Entry({ logo, name, website, subtitle, dates, event, headerActions, children }: EntryProps) {
  const { active, select } = useContext(Selection)!;
  const id = useId();
  const open = active === id;
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    // The sheet scrolls on mobile, while the article scrolls on desktop.
    panel.current?.scrollTo(0, 0);
    panel.current?.querySelector("article")?.scrollTo(0, 0);
    panel.current?.focus({ preventScroll: true });

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest(".entry, .entry-detail")) select(null);
    }
    function onKey(event: KeyboardEvent) {
      const sheet = panel.current;
      if (!sheet || event.defaultPrevented || sheet.querySelector("dialog[open]")) return;
      if (event.key === "Tab" && window.matchMedia("(max-width: 800px)").matches) {
        const items = Array.from(sheet.querySelectorAll<HTMLElement>("a[href], button:enabled"))
          .filter(item => item.getClientRects().length > 0);
        const first = items[0];
        const last = items.at(-1);
        const focused = document.activeElement;
        if (first && last && (focused === sheet || !sheet.contains(focused) ||
            focused === (event.shiftKey ? first : last))) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
      if (event.key === "Escape" && !(event.target instanceof Element && event.target.closest(".entry-detail dialog"))) {
        select(null);
        trigger.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, select]);

  return (
    <li>
      <button ref={trigger} type="button"
        className="entry flex w-full cursor-pointer items-center py-2 text-left"
        aria-expanded={open} aria-controls={id} aria-haspopup="dialog"
        onClick={() => select(open ? null : id)}>
        <Logo src={logo} size={30} />
        <span>{name}<span className="subtitle block">{subtitle}</span></span>
        {dates && <small className="ml-auto max-w-[40%] text-right">{dates}</small>}
        <span aria-hidden="true" className="entry-mark">{open ? "−" : "+"}</span>
      </button>
      <dialog open={open} inert={!open} ref={panel} id={id} aria-labelledby={id + "-title"} className="entry-detail">
        <article>
          <div className="detail-bar">
            <h2>{dates ?? event ?? "Selected project"}</h2>
            <button type="button" onClick={() => {
              select(null);
              trigger.current?.focus({ preventScroll: true });
            }}>
              <Image src="/pieces/bN.svg" alt="" width={19} height={19} />
              <span className="max-[801px]:hidden">Back to chess</span>
              <span className="min-[801px]:hidden">Close</span>
            </button>
          </div>
          <header>
            <Logo src={logo} size={42} />
            <div>
              <h3 id={id + "-title"}>
                {website ? (
                  <a className="detail-link" href={website} target="_blank" rel="noopener noreferrer">
                    {name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : name}
              </h3>
              <div className="detail-subtitle">{subtitle}</div>
            </div>
            {headerActions}
          </header>
          {children}
        </article>
      </dialog>
    </li>
  );
}
