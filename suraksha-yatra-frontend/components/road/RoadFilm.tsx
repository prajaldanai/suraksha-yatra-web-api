"use client";

import { useEffect, useRef } from "react";
import type { FilmView, RoadFilm as Film } from "@/lib/road-film/film";
import { pictureSet, pictureUrl, shots } from "@/lib/road-film/shots";

type RoadFilmProps = {
  /** The views of this film, in order. */
  views: FilmView[];
  /** Which view to show. 0 is the first one, 0.5 is half way to the second one. */
  position?: number;
  /** 0..1, for views that follow a form. */
  progress?: number;
  /** True where the scenery is only a background. Screen readers then skip it. */
  isDecoration?: boolean;
};

const mapPicture = {
  alt: "The hills around the BP Highway from above, with a route drawn on the road",
  focus: { wide: [0.5, 0.5], tall: [0.6, 0.5] },
};

// Real scenery that moves. A still picture is on the page from the start; the live version
// (vehicles, mist, camera) is loaded after that and fades in on top of it. The still picture
// remains if the browser has no WebGL or the visitor prefers reduced motion.
export function RoadFilm({
  views,
  position = 0,
  progress = 0,
  isDecoration = false,
}: RoadFilmProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<Film | null>(null);
  const latest = useRef({ position, progress });
  const viewList = views.join(" ");

  // Tell the film where the visitor is. This does not draw anything by itself.
  useEffect(() => {
    latest.current = { position, progress };
    if (filmRef.current) Object.assign(filmRef.current, latest.current);
  }, [position, progress]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let film: Film | null = null;
    let onScreen = true;
    let cancelled = false;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 z-1 size-full opacity-0 transition-opacity duration-700";
    canvas.setAttribute("aria-hidden", "true");

    const playOrPause = () => (onScreen && !document.hidden ? film?.start() : film?.stop());

    async function load() {
      try {
        const { RoadFilm: FilmClass } = await import("@/lib/road-film/film");
        if (cancelled || !box) return;
        box.append(canvas);
        film = new FilmClass({
          canvas,
          views: viewList.split(" ") as FilmView[],
          onReady: () => {
            canvas.style.opacity = "1";
          },
          onFail: () => {
            canvas.style.opacity = "0";
          },
        });
        filmRef.current = Object.assign(film, latest.current);
        playOrPause();
      } catch {
        canvas.remove(); // no WebGL: the still picture stays
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !box) return;
      const { left, top, width, height } = box.getBoundingClientRect();
      const x = ((event.clientX - left) / width) * 2 - 1;
      const y = 1 - ((event.clientY - top) / height) * 2;
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1) film?.point(x, y);
    }

    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      playOrPause();
    });
    watcher.observe(box);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", playOrPause);
    // Wait a moment, so that the text and the form are ready for use first.
    const timer = setTimeout(load, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      watcher.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", playOrPause);
      film?.dispose();
      filmRef.current = null;
      canvas.remove();
    };
  }, [viewList]);

  // The map can be turned by dragging it.
  const mapIsShown = views[Math.round(position)] === "map";
  function onDrag(event: React.PointerEvent) {
    if (!mapIsShown || event.buttons !== 1) return;
    const { width, height } = event.currentTarget.getBoundingClientRect();
    filmRef.current?.drag(event.movementX / width, event.movementY / height);
  }

  const view = views[Math.min(views.length - 1, Math.max(0, Math.round(position)))];
  const { alt, focus } = view === "map" ? mapPicture : shots[view];

  return (
    <div
      ref={boxRef}
      onPointerDown={(event) => mapIsShown && event.currentTarget.setPointerCapture(event.pointerId)}
      onPointerMove={onDrag}
      className={`absolute inset-0 isolate overflow-hidden ${mapIsShown ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""}`}
    >
      {/* Plain <img>: the sizes are made ahead of time, and the film uses the same files. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={pictureUrl(view, 1280)}
        srcSet={pictureSet(view)}
        sizes="max(100vw, 178vh)"
        alt={isDecoration ? "" : alt}
        fetchPriority="high"
        className="film-picture"
        style={
          {
            "--wide": focus.wide.map((n) => `${n * 100}%`).join(" "),
            "--tall": focus.tall.map((n) => `${n * 100}%`).join(" "),
          } as React.CSSProperties
        }
      />
    </div>
  );
}
