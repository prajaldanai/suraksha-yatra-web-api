"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { HomeButton } from "@/components/brand/HomeButton";
import { RoadFilm } from "@/components/road/RoadFilm";
import type { FilmView } from "@/lib/road-film/film";

const ProgressContext = createContext<(progress: number) => void>(() => {});

/** Moves the scene on: call it with the number of finished fields. */
export function useRoadProgress(finished: number, total: number) {
  const setProgress = useContext(ProgressContext);

  useEffect(() => {
    setProgress(finished / total);
    return () => setProgress(0);
  }, [setProgress, finished, total]);
}

const views: FilmView[] = ["login", "register"];

// The scenery behind login (dusk) and registration (first light). It stays on the screen
// while the visitor moves between the two pages: mist rolls over one road and clears on the
// other. The form stands on solid colour that fades into the picture.
export function AuthStage({ children }: { children: ReactNode }) {
  const isLogin = usePathname() === "/login";
  const [progress, setProgress] = useState(0);

  return (
    <div
      data-scene={isLogin ? "night" : "haze"}
      className="relative isolate flex min-h-dvh flex-col bg-ground"
    >
      <div className="relative h-[36svh] max-h-96 min-h-60 shrink-0 lg:absolute lg:inset-0 lg:-z-10 lg:h-auto lg:max-h-none">
        <RoadFilm
          views={views}
          position={isLogin ? 0 : 1}
          progress={progress}
          isDecoration
        />
        <div
          className={`pointer-events-none absolute inset-0 max-lg:bg-linear-to-t max-lg:from-ground max-lg:to-transparent max-lg:to-35% ${
            isLogin
              ? "lg:bg-[linear-gradient(to_right,var(--ground)_30%,transparent_66%)]"
              : "lg:bg-[linear-gradient(to_left,var(--ground)_35%,transparent_60%)]"
          }`}
        />
      </div>

      <header className="absolute top-4 left-4 lg:top-7 lg:left-10 short:top-5">
        <HomeButton />
      </header>

      <ProgressContext value={setProgress}>{children}</ProgressContext>
    </div>
  );
}
