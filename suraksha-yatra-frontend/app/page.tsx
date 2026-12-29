import { redirect } from "next/navigation";

// The homepage is not built yet, so "/" sends visitors to the login page.
export default function Home() {
  redirect("/login");
}
