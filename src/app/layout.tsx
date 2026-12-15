import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";

const raleway = localFont({
  src: "./fonts/raleway-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-raleway",
  preload: true,
});

export const metadata: Metadata = {
  title: "wecak — Digital Product & Visual Craft",
  description: "Less friction. Better rhythm. I design web and mobile apps built on clean component logic, sharp typography, and zero unnecessary noise.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={raleway.variable}>
      <body>{children}</body>
    </html>
  );
}
