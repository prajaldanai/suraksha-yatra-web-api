import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Anek_Latin } from "next/font/google";
import "./globals.css";

// One type family for two scripts. "wdth" is the width axis used by .headline.
const anekLatin = Anek_Latin({
  variable: "--font-anek-latin",
  subsets: ["latin"],
  axes: ["wdth"],
});

const anekDevanagari = Anek_Devanagari({
  variable: "--font-anek-devanagari",
  subsets: ["devanagari"],
  weight: "800", // one weight only: the full family is over 700 KB
  preload: false, // used for a few words only
});

export const metadata: Metadata = {
  title: { default: "Suraksha Yatra", template: "%s | Suraksha Yatra" },
  description: "Community road incident reporting and travel safety for Nepal.",
};

export const viewport: Viewport = { themeColor: "#ffb81c" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${anekLatin.variable} ${anekDevanagari.variable} antialiased`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
