import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ORION AI — Think Beyond the Possible",
  description: "Asisten AI untuk belajar, berpikir, riset, dan berkarya.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}