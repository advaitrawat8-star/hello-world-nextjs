import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memora — AI flashcards that make studying stick",
  description:
    "Turn any topic or your notes into spaced-repetition flashcards. Build a daily study habit with streaks, smart review scheduling, and AI-generated decks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
