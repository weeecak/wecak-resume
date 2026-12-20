import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { SiteShell } from "@/components/site-shell";
import { publishedEntries } from "@/lib/studio/store";
import "./globals.css";

const raleway = localFont({
  src: [
    { path: "./fonts/raleway-latin.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/raleway-latin-italic.woff2", weight: "100 900", style: "italic" },
  ],
  display: "swap",
  variable: "--font-raleway",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://wecak.com"),
  title: { default: "Wicaksono — UI/UX Designer · wecak", template: "%s · wecak" },
  description: "Wicaksono — UI/UX Designer based in Jakarta. SIPALA project and myBCA design exploration.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const showNotes = (await publishedEntries("notes")).length > 0;
  return <html lang="en" className={raleway.variable}><body><SiteShell showNotes={showNotes}>{children}</SiteShell></body></html>;
}
