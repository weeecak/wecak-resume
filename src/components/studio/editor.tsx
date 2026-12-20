"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, ImagePlus, Plus, X } from "lucide-react";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { Button } from "@/components/ui/button";
import { saveStudioEntry, setEntryArchived } from "@/lib/studio/actions";
import { canPublish, statusNames, type StudioRole } from "@/lib/studio/access";
import {
  collections, maxSections, publicEntryHref, studioEntryHref, studioImageHref,
  type Collection, type StudioEntry, type StudioImage, type StudioSection,
} from "@/lib/studio/schema";
import styles from "./studio.module.css";

function ImageField({ entry, image, name, label }: {
  entry?: StudioEntry; image?: StudioImage; name: string; label: string;
}) {
  return (
    <div className={styles.imageField}>
      {entry && image && <img className={styles.imagePreview} src={studioImageHref(entry, image)} alt={image.alt} />}
      <label className={styles.upload}>
        <ImagePlus aria-hidden="true" />
        <span>{image ? `Replace ${label.toLowerCase()}` : label}<small>JPG, PNG, WebP · up to 5 MB</small></span>
        <input type="file" name={name} accept="image/jpeg,image/png,image/webp" />
      </label>
      <Input label="Image description" name={`${name}.alt`} defaultValue={image?.alt} maxLength={240} hint="Describe what the image shows." />
      {image && <label className={styles.check}><input type="checkbox" name={`${name}.remove`} /> Remove current image</label>}
    </div>
  );
}

export function ArchiveControl({ entry }: { entry: StudioEntry }) {
  const archived = entry.status === "archived";
  const target = { collection: entry.collection, slug: entry.slug, revision: entry.revision };
  const [feedback, action, pending] = useActionState(setEntryArchived.bind(null, target, !archived), {});
  return <form className={styles.archiveControl} action={action}>
    <span className={styles.muted}>{archived ? "Restore this entry as a draft to continue editing." : "Archiving removes this entry from the local portfolio and keeps it in Studio."}</span>
    <Button type="submit" variant="outline" disabled={pending}>{pending ? "Saving…" : archived ? "Restore draft" : "Archive entry"}</Button>
    {feedback.error && <p role="alert" className={styles.error}>{feedback.error}</p>}
  </form>;
}

export function StudioEditor({ collection, entry, saved, role }: {
  collection: Collection; entry?: StudioEntry; saved?: string; role: StudioRole;
}) {
  const [sections, setSections] = useState(() => entry?.sections.map((section, id) => ({ id, section })) ?? []);
  const nextId = useRef(sections.length);
  const [feedback, submit, pending] = useActionState(
    saveStudioEntry.bind(null, { collection, slug: entry?.slug, revision: entry?.revision }), {},
  );
  const label = collections[collection].singular;
  const published = entry?.status === "published";
  const publisher = canPublish(role);

  function addSection() {
    const id = nextId.current++;
    const section: StudioSection = { title: "", body: "" };
    setSections(items => [...items, { id, section }]);
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div><Link className={styles.back} href={`/studio?type=${collection}`}>{collections[collection].label}</Link><h1>{entry ? `Edit ${label.toLowerCase()}` : `New ${label.toLowerCase()}`}</h1></div>
        <div className={styles.actions}>
          <Button asChild variant="outline" className={styles.publishingJump}><a href="#editor-publishing">Publishing</a></Button>
          {entry && <Button asChild variant="outline"><Link href={`${studioEntryHref(entry)}/preview`}><Eye aria-hidden="true" /> Preview saved entry</Link></Button>}
          {published && <Button asChild variant="ghost"><Link href={publicEntryHref(entry)}>View page <ArrowUpRight aria-hidden="true" /></Link></Button>}
        </div>
      </div>

      <form className={styles.editor} onSubmit={event => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const data = new FormData(event.currentTarget, submitter);
        startTransition(() => submit(data));
      }}>
        <div className={styles.editorMain}>
          <section className={styles.panel} aria-labelledby="editor-writing">
            <h2 id="editor-writing">Content</h2>
            <Input label="Title" name="title" defaultValue={entry?.title} maxLength={120} isRequired validationBehavior="native" />
            <Textarea label="Summary" name="summary" defaultValue={entry?.summary} maxLength={280} rows={2} hint="Shown in the collection and below the title." />
            <Textarea label={collection === "notes" ? "Article" : "Overview"} name="body" defaultValue={entry?.body} maxLength={40000} rows={8} resize="vertical" hint="Use a blank line to start a new paragraph." />
          </section>
          <section className={styles.panel} aria-labelledby="editor-sections">
            <div className={styles.panelHeading}><h2 id="editor-sections">Sections</h2><Button type="button" variant="outline" onClick={addSection} disabled={pending || sections.length >= maxSections}><Plus aria-hidden="true" /> Add section</Button></div>
            {sections.length === 0 && <p className={styles.muted}>Add headings, text, and images to structure the article.</p>}
            {sections.map(({ id, section }, index) => (
              <fieldset className={styles.sectionFields} key={id}>
                <legend>Section {index + 1}</legend>
                <div className={styles.panelHeading}>
                  <Input className="min-w-0 flex-1" label="Heading" name={`section.${id}.title`} defaultValue={section.title} maxLength={100} />
                  <Button type="button" size="icon" variant="ghost" aria-label={`Remove section ${index + 1}`} disabled={pending} onClick={() => setSections(items => items.filter(item => item.id !== id))}><X aria-hidden="true" /></Button>
                </div>
                <input type="hidden" name="section" value={id} />
                <Textarea label="Section text" name={`section.${id}.body`} defaultValue={section.body} maxLength={20000} rows={4} resize="vertical" />
                <ImageField name={`section.${id}.image`} label="Section image" entry={entry} image={section.image} />
              </fieldset>
            ))}
          </section>
        </div>

        <aside className={styles.editorSide} aria-label="Entry settings">
          <section className={styles.panel} aria-labelledby="editor-publishing">
            <div className={styles.panelHeading}><h2 id="editor-publishing">Publishing</h2><span className={styles.status} data-published={published}>{statusNames[entry?.status ?? "draft"]}</span></div>
            <Input label={entry ? "Page URL" : "URL slug"} name="slug" defaultValue={entry ? publicEntryHref(entry) : undefined} isReadOnly={!!entry} maxLength={entry ? undefined : 72} hint={entry ? undefined : "Leave blank to use the title."} />
            {feedback.error && <p role="alert" className={styles.error}>{feedback.error}</p>}
            {!feedback.error && saved && <p role="status" className={styles.muted}>{saved === "published" ? "Published to the local portfolio." : saved === "review" ? "Submitted for review." : "Draft saved."}</p>}
            {pending && <p role="status" className={styles.muted}>Saving entry…</p>}
            <div className={styles.formActions}>
              <Button variant="outline" type="submit" name="status" value="draft" disabled={pending}>{published ? "Move to draft" : "Save draft"}</Button>
              {publisher
                ? <Button type="submit" name="status" value="published" disabled={pending}>{published ? "Update published page" : "Publish locally"}</Button>
                : <Button type="submit" name="status" value="review" disabled={pending}>{entry?.status === "review" ? "Update for review" : "Submit for review"}</Button>}
            </div>
          </section>
          <section className={styles.panel} aria-labelledby="editor-cover">
            <h2 id="editor-cover">Cover</h2>
            <p className={styles.muted}>Use a 4:3 image for the collection thumbnail.</p>
            <ImageField name="cover" label="Cover image" entry={entry} image={entry?.cover} />
          </section>
          {collection !== "notes" && <section className={styles.panel} aria-labelledby="editor-details"><h2 id="editor-details">Project details</h2><Input label="My role" name="role" defaultValue={entry?.role} maxLength={100} /><Input label="External link" name="externalUrl" type="url" defaultValue={entry?.externalUrl} maxLength={2048} hint="Optional, for example the Dribbble project." /></section>}
        </aside>
      </form>
      {entry && publisher && <ArchiveControl entry={entry} />}
    </>
  );
}
