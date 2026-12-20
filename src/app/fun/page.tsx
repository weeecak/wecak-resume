import type { Metadata } from "next";
import { Contact, ExplorationFeature, PageIntro } from "@/components/portfolio";
import { PublishedCards } from "@/components/studio/public-content";
import { publishedEntries } from "@/lib/studio/store";
export const metadata: Metadata = { title: "Fun — Design explorations" };
export default async function FunPage() {
  const entries = await publishedEntries("fun");
  return <><PageIntro title="Design explorations" /><section aria-label="Selected explorations"><h2 className="sr-only">Selected explorations</h2><ExplorationFeature /><PublishedCards entries={entries} /></section><Contact /></>;
}
