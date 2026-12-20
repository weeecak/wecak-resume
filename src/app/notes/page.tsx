import type { Metadata } from "next";
import Link from "next/link";
import { NotebookPen, ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/portfolio";
import { PublishedCards } from "@/components/studio/public-content";
import { publishedEntries } from "@/lib/studio/store";
import { Button } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyContent } from "@/components/ui/empty";
import styles from "@/components/portfolio.module.css";
export const metadata: Metadata = { title: "Notes" };
export default async function NotesPage() {
  const entries = await publishedEntries("notes");
  if (entries.length) return <><PageIntro title="Notes" /><section aria-label="Published notes"><PublishedCards entries={entries} /></section></>;
  return <><PageIntro title="Notes" /><div className={styles.notesEmpty}><Empty><EmptyHeader><EmptyMedia variant="icon"><NotebookPen aria-hidden="true" /></EmptyMedia><EmptyTitle>No notes published yet</EmptyTitle></EmptyHeader><EmptyContent><Button asChild variant="outline"><Link href="/work/sipala">View SIPALA <ArrowRight data-icon="inline-end" aria-hidden="true" /></Link></Button></EmptyContent></Empty></div></>;
}
