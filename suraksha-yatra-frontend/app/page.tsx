import type { Viewport } from "next";
import { HillRoad } from "@/components/landing/HillRoad";
import { RoadStory } from "@/components/landing/RoadStory";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Chapter, Hero } from "@/components/landing/StoryChapters";

export const viewport: Viewport = { themeColor: "#0c2a33" };

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <RoadStory>
          <Hero />
          <Chapter
            id="how"
            title="Someone finds it"
            text="Rain has brought a slope down across the road. The first driver to reach it marks the spot, so the next one is not surprised by it."
            status="reported"
          />
          <Chapter
            title="Others confirm it"
            text="One report could be a mistake. When more people on the same road see the same thing, the report counts as verified."
            status="verified"
          />
          <Chapter
            title="You know before you leave"
            text="Check your route while you are still at home. If there is trouble on a bend, you can wait, or plan the day another way."
            status="on-route"
            hint="Drag the hills to look around."
          />
        </RoadStory>
        <HillRoad />
      </main>
      <SiteFooter />
    </>
  );
}
