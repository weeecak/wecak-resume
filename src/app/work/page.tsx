import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Contact, PageIntro, ProjectFeature } from "@/components/portfolio";
import { PublishedCards } from "@/components/studio/public-content";
import { publishedEntries } from "@/lib/studio/store";
import styles from "@/components/portfolio.module.css";
export const metadata: Metadata = { title: "Work — Selected projects" };
export default async function WorkPage() {
  const entries = await publishedEntries("work");
  return <><PageIntro title="Selected work" /><section aria-label="Selected projects"><h2 className="sr-only">Selected projects</h2><ProjectFeature /><PublishedCards entries={entries} /></section><div className={styles.workAside}><Link className={styles.textLink} href="/fun">View design explorations <ArrowUpRight aria-hidden="true" /></Link></div><Contact /></>;
}
