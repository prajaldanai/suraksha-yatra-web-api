import type { Metadata } from "next";
import { Bricolage_Grotesque, Noto_Sans_Devanagari, Public_Sans } from "next/font/google";
import "./globals.css";

// Body text
const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

// Headings
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

// Nepali brand name
const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: "500",
});

export const metadata: Metadata = {
  title: { default: "Suraksha Yatra", template: "%s | Suraksha Yatra" },
  description: "Community road incident reporting and travel safety for Nepal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${publicSans.variable} ${bricolage.variable} ${devanagari.variable} antialiased`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
