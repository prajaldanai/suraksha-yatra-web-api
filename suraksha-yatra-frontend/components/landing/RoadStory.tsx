"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RoadFilm } from "@/components/road/RoadFilm";
import type { FilmView } from "@/lib/road-film/film";

// One view for every chapter, with the colours of its text and its place on the road.
const chapters: { view: FilmView; scene: "night" | "haze"; km: number }[] = [
  { view: "hero", scene: "night", km: 15.4 },
  { view: "hazard", scene: "night", km: 6.5 },
  { view: "above", scene: "night", km: 6.5 },
  { view: "map", scene: "haze", km: 6.9 },
];
const views = chapters.map((chapter) => chapter.view);

// The opening of the landing page. The film stays in place while the chapters scroll past
// it, and the scroll position decides which part of the film is shown.
// Wide screens: the text scrolls over the left half. Small screens: it scrolls below.
export function RoadStory({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const chaptersRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0); // 0 is the hero, 1 is the first chapter ...

  useEffect(() => {
    let frame = 0;

    function measure() {
      frame = 0;
      const stage = stageRef.current;
      const sections = Array.from(chaptersRef.current?.children ?? []);
      if (!stage || sections.length === 0) return;

      // The line where people read: the middle of the space that is free for text.
      const top = stage.offsetHeight < window.innerHeight * 0.9 ? stage.offsetHeight : 0;
      const readingLine = (top + window.innerHeight) / 2;
      const middles = sections.map((section) => {
        const box = section.getBoundingClientRect();
        return box.top + box.height / 2;
      });

      const next = middles.findIndex((middle) => middle > readingLine);
      if (next === 0) return setPosition(0);
      if (next === -1) return setPosition(sections.length - 1);
      const between =
        (readingLine - middles[next - 1]) / (middles[next] - middles[next - 1]);
      // Hold still near each chapter and change the picture only between two of them.
      setPosition(next - 1 + Math.min(1, Math.max(0, (between - 0.32) / 0.36)));
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(measure);
    }

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const { scene, km } = chapters[Math.round(position)];

  return (
    <div data-scene={scene} className="bg-ground">
      <div
        ref={stageRef}
        className="sticky top-0 z-10 h-[47svh] overflow-hidden bg-inherit lg:z-0 lg:h-dvh"
      >
        <RoadFilm views={views} position={position} />
        {(["night", "haze"] as const).map((name) => (
          <div
            key={name}
            data-scene={name}
            className={`film-fade transition-opacity duration-700 ${scene === name ? "" : "opacity-0"}`}
          />
        ))}
        <Place km={km} />
      </div>
      {/* Pointer events pass through to the map; the text itself can still be used. */}
      <div ref={chaptersRef} className="pointer-events-none relative lg:-mt-[100dvh]">
        {children}
      </div>
    </div>
  );
}

// The climb of the real road in metres, at 64 evenly spaced points (SRTM elevation data).
const heights = [
  560, 560, 560, 570, 580, 580, 590, 610, 620, 630, 630, 640, 660, 670, 690, 700, 720, 730, 750,
  770, 790, 800, 800, 820, 830, 850, 870, 880, 880, 900, 910, 920, 930, 940, 950, 970, 970, 1000,
  1010, 1020, 1040, 1050, 1080, 1080, 1100, 1120, 1130, 1140, 1160, 1180, 1190, 1210, 1210, 1190,
  1220, 1240, 1240, 1250, 1280, 1300, 1310, 1300, 1330, 1310,
];
const roadLength = 15.7; // km

/** Where this picture is: the real place, its altitude, and the climb of the road. */
function Place({ km }: { km: number }) {
  const share = km / roadLength;
  const here = heights[Math.round(share * (heights.length - 1))];
  const y = (height: number) => 100 - ((height - 560) / (1330 - 560)) * 100;
  const line = heights.map((h, i) => `${(i / (heights.length - 1)) * 100},${y(h)}`).join(" ");

  return (
    <div className="pointer-events-none absolute right-4 bottom-3 flex items-end gap-4 text-[0.8125rem] leading-none font-medium text-text transition-colors duration-700 [text-shadow:0_0_3px_var(--ground),0_0_9px_var(--ground)] lg:right-10 lg:bottom-6 lg:text-[0.9375rem]">
      <p className="tabular-nums">BP Highway, Sindhuli, about {here.toLocaleString("en")} m up</p>
      <div className="relative h-5 w-16 shrink-0 lg:h-6 lg:w-24" aria-hidden="true">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="size-full overflow-visible drop-shadow-[0_0_3px_var(--ground)]"
        >
          <polyline
            points={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className="absolute size-3 -translate-1/2 rounded-full border-2 border-white bg-teal transition-[left,top] duration-1000"
          style={{ left: `${share * 100}%`, top: `${y(here)}%` }}
        />
      </div>
    </div>
  );
}
