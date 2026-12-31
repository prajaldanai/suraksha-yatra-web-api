import type { Viewport } from "next";
import { AuthStage } from "@/components/auth/AuthStage";

export const viewport: Viewport = { themeColor: "#0c2a33" };

// Shared by login and registration only. The "(with-road)" folder name is not part of the
// address. Forgot password sits outside it, so it does not load the film of the road.
export default function RoadLayout({ children }: LayoutProps<"/">) {
  return <AuthStage>{children}</AuthStage>;
}
