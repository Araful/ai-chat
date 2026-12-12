import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chatty — Your Chaotic AI Friend",
  description: "A playful AI chat playground for ideas, jokes, games, and random rabbit holes."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}