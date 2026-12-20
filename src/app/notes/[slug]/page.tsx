import { notFound } from "next/navigation";
import { ContentArticle } from "@/components/studio/public-content";
import { publishedEntry } from "@/lib/studio/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const entry = await publishedEntry("notes", (await params).slug);
  if (!entry) notFound();
  return { title: entry.title, description: entry.summary };
}

export default async function EntryPage({ params }: Props) {
  const entry = await publishedEntry("notes", (await params).slug);
  if (!entry) notFound();
  return <ContentArticle entry={entry} />;
}
