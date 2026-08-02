import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Jeopardy Night! 🎉",
  description:
    "A playful, local-multiplayer Jeopardy game show — upload your own packs, buzz in with the keyboard, and crown a champion.",
};

export const viewport: Viewport = {
  themeColor: "#060B3B",
  width: "device-width",
  initialScale: 1,
  // Let the board run edge to edge on notched phones; safe-area insets are
  // handled per-component where it matters (the sticky scoreboard).
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${anton.variable}`}>
      <body className="min-h-screen font-sans" style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
