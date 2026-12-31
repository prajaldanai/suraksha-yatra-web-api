import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

// Empty on purpose. The dashboard will be built in a later sprint.
export default function DashboardPage() {
  return (
    <main>
      <h1 className="sr-only">Dashboard</h1>
    </main>
  );
}
