import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BackLink, CaseStudyLayout, Contact } from "@/components/portfolio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { collections, publicEntryHref, studioImageHref, type StudioEntry, type StudioImage } from "@/lib/studio/schema";
import styles from "@/components/portfolio.module.css";
import content from "./public-content.module.css";

function EntryImage({ entry, image, cover = false }: { entry: StudioEntry; image: StudioImage; cover?: boolean }) {
  return <img className={cover ? content.cover : content.image} src={studioImageHref(entry, image)} alt={image.alt} loading={cover ? "eager" : "lazy"} decoding="async" />;
}

function Paragraphs({ text }: { text: string }) {
  return text.split(/\n\s*\n/).filter(Boolean).map((part, index) => <p className={content.paragraph} key={index}>{part}</p>);
}

export function PublishedCards({ entries }: { entries: StudioEntry[] }) {
  if (!entries.length) return null;
  return (
    <ul className={content.cards}>
      {entries.map(entry => (
        <li key={entry.slug}>
          <Link className={content.card} href={publicEntryHref(entry)}>
            {entry.cover && <img src={studioImageHref(entry, entry.cover)} alt="" loading="lazy" decoding="async" />}
            <div>
              <h3>{entry.title} <ArrowUpRight aria-hidden="true" /></h3>
              {entry.summary && <p>{entry.summary}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ContentArticle({ entry, preview = false }: { entry: StudioEntry; preview?: boolean }) {
  const sections = [
    ...(entry.body ? [{ id: "overview", name: "Overview" }] : []),
    ...entry.sections.map((section, index) => ({ id: `section-${index + 1}`, name: section.title })),
  ];
  const article = <>
    {entry.body && <section id="overview">{entry.collection !== "notes" && <h2>Overview</h2>}<Paragraphs text={entry.body} /></section>}
    {entry.sections.map((section, index) => (
      <section id={`section-${index + 1}`} key={index}>
        <h2>{section.title}</h2>
        <Paragraphs text={section.body} />
        {section.image && <figure className={styles.articleImage}><EntryImage entry={entry} image={section.image} /></figure>}
      </section>
    ))}
  </>;

  return (
    <div className={content.article}>
      <div className={styles.caseHeading}>
        {!preview && <BackLink href={`/${entry.collection}`}>Back to {collections[entry.collection].label}</BackLink>}
        <Badge variant="outline">{collections[entry.collection].singular}</Badge>
        <h1>{entry.title}</h1>
        {entry.summary && <p>{entry.summary}</p>}
        {entry.role && <dl className={styles.caseFacts}><div><dt>My role</dt><dd>{entry.role}</dd></div></dl>}
        {entry.collection === "notes" && entry.publishedAt && (
          <p><time dateTime={entry.publishedAt}>{new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(entry.publishedAt))}</time></p>
        )}
      </div>
      {entry.cover && <figure className={content.coverFrame}><EntryImage entry={entry} image={entry.cover} cover /></figure>}
      {sections.length > 1 && entry.collection !== "notes" && !preview
        ? <CaseStudyLayout sections={sections}>{article}</CaseStudyLayout>
        : <article className={`${styles.caseArticle} ${content.readingColumn}`}>{article}</article>}
      {entry.externalUrl && <Button asChild variant="outline"><a href={entry.externalUrl} target="_blank" rel="noreferrer">View external link <ArrowUpRight aria-hidden="true" /></a></Button>}
      {!preview && entry.collection !== "notes" && <Contact />}
    </div>
  );
}
