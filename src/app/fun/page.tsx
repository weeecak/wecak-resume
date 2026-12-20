import type { Metadata } from "next";
import { Contact, ExplorationFeature, PageIntro } from "@/components/portfolio";
export const metadata: Metadata = { title: "Fun — Design explorations" };
export default function FunPage() {
  return <><PageIntro title="Design explorations" /><section aria-label="Selected exploration"><h2 className="sr-only">Selected exploration</h2><ExplorationFeature /></section><Contact /></>;
}
