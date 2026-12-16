"use client";

import { NavigationArrow } from "./navigation-arrow";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type GalleryProps = {
  project: string;
  images: readonly (readonly [file: string, width: number, height: number, caption: string, original?: string, view?: string])[];
};

export function ProjectGallery({ project, images }: GalleryProps) {
  const directory = `/projects/${project.toLowerCase()}`;
  const [{ index, target, previous }, setSlide] = useState({
    index: 0, target: 0, previous: -1,
  });
  const viewer = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);

  // Decode oversized diagrams at display resolution before either adjacent slide advances.
  useEffect(() => {
    for (const offset of [-1, 1]) {
      const [file, , , , original] = images[(index + offset + images.length) % images.length];
      if (!original) continue;
      const preview = new window.Image();
      preview.fetchPriority = "low";
      preview.src = `${directory}/${file}`;
      // Normal slide loading will retry if the speculative request fails.
      void preview.decode().catch(() => {});
    }
  }, [directory, images, index]);

  function step(by: number) {
    setSlide(current => {
      const next = (current.target + by + images.length) % images.length;
      // A quick reversal can reuse the outgoing, already decoded layer.
      if (next === current.previous) {
        return { index: next, target: next, previous: current.index };
      }
      return { ...current, target: next };
    });
  }

  useEffect(() => {
    if (previous < 0) return;
    const timer = window.setTimeout(() => {
      setSlide(current => ({ ...current, previous: -1 }));
    }, 260);
    return () => window.clearTimeout(timer);
  }, [previous]);

  function layers() {
    // Keep the same image element mounted from loading through the crossfade.
    return [...new Set([previous, index, target])].filter(i => i >= 0).map(i => {
      const [file, width, height, label, , view] = images[i];
      const pending = i === target && i !== index;
      return (
        <span key={i} className="gallery-layer" data-state={
          pending ? "pending" : i === index && previous >= 0 ? "incoming" : "still"
        }>
          <Image data-view={view} src={`${directory}/${file}`} width={width} height={height}
            className={i === index ? "gallery-active" : "gallery-hidden"}
            alt={i === index ? label : ""} unoptimized loading={pending ? "eager" : "lazy"}
            onLoad={pending ? () => {
              setSlide(current => current.target === i && current.index !== i
                ? { index: i, target: i, previous: current.index }
                : current);
            } : undefined}
            onError={pending ? () => {
              setSlide(current => current.target === i ? { ...current, target: current.index } : current);
            } : undefined} />
        </span>
      );
    });
  }

  const swipe = {
    onTouchStart(event: React.TouchEvent) {
      touch.current = event.touches.length === 1 ? event.touches[0].clientX : null;
    },
    onTouchEnd(event: React.TouchEvent) {
      const dx = event.changedTouches[0].clientX - (touch.current ?? 0);
      if (touch.current !== null && Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
      touch.current = null;
    },
  };

  function controls() {
    return (
      <div className="gallery-controls">
        <button aria-label="Previous image" onClick={() => step(-1)}><NavigationArrow direction={-1} /></button>
        <span aria-live="polite">{index + 1} / {images.length}</span>
        <button aria-label="Next image" onClick={() => step(1)}><NavigationArrow direction={1} /></button>
      </div>
    );
  }

  const [file, , , caption, original] = images[index];
  const src = `${directory}/${original ?? file}`;
  return (
    <>
      <figure className="project-picture">
        <button aria-label={`Enlarge image — ${caption}`}
          {...swipe}
          onClick={() => viewer.current?.showModal()}>
          {layers()}
        </button>
        <figcaption>
          <span className="gallery-caption" key={index}>{caption}</span>
          {controls()}
        </figcaption>
      </figure>
      <dialog ref={viewer} className="project-viewer" aria-label={`${project} image viewer`}
        onClick={event => { if (event.target === event.currentTarget) viewer.current?.close(); }}
        onKeyDown={event => {
          event.stopPropagation();
          if (event.key === "Escape") {
            event.preventDefault();
            viewer.current?.close();
          }
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}>
        <div>
          <a href={src} target="_blank" rel="noopener noreferrer"
            className="viewer-stage" {...swipe} aria-label="Open full-resolution image in a new tab">
            {layers()}
          </a>
          <div className="viewer-bar">
            <span className="gallery-caption" key={index}>{caption}</span>
            {controls()}
            <button onClick={() => viewer.current?.close()}>Close</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
