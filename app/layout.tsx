import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Astral — Learn without limits",
  description: "A modern online learning experience."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
