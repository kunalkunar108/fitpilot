import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FitPilot — Gym Management",
  description: "The operating system for modern gyms.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}