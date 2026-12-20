"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  isCollection, maxImageSize, maxSections, maxUploadSize, slugPattern,
  studioEntryHref, type Collection, type StudioEntry, type StudioImage,
} from "./schema";
import { EntryConflict, readEntry, studioAvailable, writeEntry } from "./store";
import { canEdit, canPublish } from "./access";
import { recordActivity } from "./account-store";
import { currentStudioUser } from "./session";

export type EditorFeedback = { error?: string };
type EditorTarget = { collection: Collection; slug?: string; revision?: string };
class InvalidEntry extends Error {}

function field(form: FormData, name: string, max: number, label: string) {
  const value = form.get(name);
  const text = typeof value === "string" ? value.trim() : "";
  if (text.length > max) throw new InvalidEntry(`${label} must be at most ${max} characters.`);
  return text;
}

function imageExtension(bytes: Buffer) {
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpg";
  return null;
}

export async function saveStudioEntry(target: EditorTarget, _previous: EditorFeedback, form: FormData): Promise<EditorFeedback> {
  if (!(await studioAvailable()) || !isCollection(target.collection)) return { error: "Studio is available on localhost in development." };
  const user = await currentStudioUser();
  if (!user || user.needsPasswordChange) return { error: "Sign in to Studio to save content." };
  const { collection } = target;
  let entry: StudioEntry;

  try {
    const original = target.slug ? await readEntry(collection, target.slug) : null;
    if (target.slug && (!original || original.revision !== target.revision)) {
      throw new InvalidEntry("This entry changed in another tab. Copy your changes, then reload the editor.");
    }
    if (!canEdit(user.role, original?.status)) throw new InvalidEntry("Your role cannot edit this entry in its current status.");

    const title = field(form, "title", 120, "Title");
    if (!title) throw new InvalidEntry("Enter a title.");
    const suppliedSlug = original ? "" : field(form, "slug", 72, "URL");
    const slug = original?.slug ?? (suppliedSlug || title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 72).replace(/^-|-$/g, ""));
    if (!slugPattern.test(slug) || slug === "new" || (collection === "work" && slug === "sipala") || (collection === "fun" && slug === "mybca")) {
      throw new InvalidEntry("Choose a unique URL using lowercase letters, numbers and hyphens.");
    }
    const summary = field(form, "summary", 280, "Summary");
    const body = field(form, "body", 40000, "Article");
    const role = field(form, "role", 100, "Role");
    const externalUrl = field(form, "externalUrl", 2048, "External link");
    if (externalUrl && !URL.canParse(externalUrl)) throw new InvalidEntry("Enter a complete external URL.");
    if (externalUrl && !["https:", "http:"].includes(new URL(externalUrl).protocol)) {
      throw new InvalidEntry("Use an HTTP or HTTPS link.");
    }
    const status = form.get("status") ?? "draft";
    if (status !== "draft" && status !== "review" && status !== "published") throw new InvalidEntry("Choose a valid publishing status.");
    if (status === "published" && !canPublish(user.role)) throw new InvalidEntry("Only a Publisher or Super Admin can publish.");

    const uploads: { file: string; bytes: Buffer }[] = [];
    let totalBytes = 0;
    async function image(name: string, label: string, previous?: StudioImage) {
      const upload = form.get(name);
      const alt = field(form, `${name}.alt`, 240, `${label} description`);
      if (!(upload instanceof File) || !upload.size) {
        if (form.get(`${name}.remove`) === "on" || !previous) return undefined;
        if (!alt) throw new InvalidEntry(`Describe the ${label.toLowerCase()} for readers who cannot see it.`);
        return { ...previous, alt };
      }
      totalBytes += upload.size;
      if (upload.size > maxImageSize || totalBytes > maxUploadSize) {
        throw new InvalidEntry("Use images under 5 MB each and 16 MB total per save.");
      }
      if (!alt) throw new InvalidEntry(`Describe the ${label.toLowerCase()} for readers who cannot see it.`);
      const bytes = Buffer.from(await upload.arrayBuffer());
      const extension = imageExtension(bytes);
      if (!extension) throw new InvalidEntry("Upload a JPG, PNG, or WebP image.");
      const file = `${randomUUID()}.${extension}`;
      uploads.push({ file, bytes });
      return { file, alt };
    }

    const sectionIds = form.getAll("section");
    if (sectionIds.length > maxSections || new Set(sectionIds).size !== sectionIds.length) {
      throw new InvalidEntry(`Use up to ${maxSections} sections.`);
    }
    const sections: StudioEntry["sections"] = [];
    for (const id of sectionIds) {
      if (typeof id !== "string" || !/^\d{1,4}$/.test(id)) throw new InvalidEntry("Invalid section.");
      const name = `section.${id}`;
      const heading = field(form, `${name}.title`, 100, "Section heading");
      const copy = field(form, `${name}.body`, 20000, "Section text");
      const sectionImage = await image(`${name}.image`, "Section image", original?.sections[Number(id)]?.image);
      if (!heading && !copy && !sectionImage) continue;
      if (!heading) throw new InvalidEntry("Give each section a heading.");
      sections.push({ title: heading, body: copy, image: sectionImage });
    }
    const cover = await image("cover", "Cover image", original?.cover);
    const hasArticle = body || sections.some(section => section.body || section.image);
    if (status !== "draft" && !hasArticle && (collection === "notes" || (!cover && !summary))) {
      throw new InvalidEntry("Add some article text or a section with content first.");
    }

    const updatedAt = new Date().toISOString();
    entry = {
      collection, slug, title, summary, body, role, externalUrl, cover, sections, status,
      updatedAt, revision: randomUUID(), publishedAt: status === "published" ? original?.publishedAt ?? updatedAt : undefined,
    };
    await writeEntry(entry, uploads, target.revision);
    await recordActivity(user, status === "review" ? "Submitted for review" : status === "published" ? "Published entry" : "Saved draft", entry.title);
  } catch (error) {
    if (error instanceof InvalidEntry || error instanceof EntryConflict) return { error: error.message };
    console.error("Studio save failed", error);
    return { error: "The entry could not be saved. Your edits are still in the form." };
  }

  revalidatePath("/", "layout");
  redirect(`${studioEntryHref(entry)}?saved=${entry.status}`);
}

export async function setEntryArchived(target: { collection: Collection; slug: string; revision: string }, archive: boolean, _previous: EditorFeedback): Promise<EditorFeedback> {
  const user = await currentStudioUser();
  if (!user || user.needsPasswordChange || !canPublish(user.role) || !isCollection(target.collection)) {
    return { error: "Only a Publisher or Super Admin can archive or restore entries." };
  }
  const entry = await readEntry(target.collection, target.slug);
  if (!entry || entry.revision !== target.revision || archive === (entry.status === "archived")) {
    return { error: "This entry changed in another tab. Reload before continuing." };
  }
  const updated: StudioEntry = {
    ...entry, status: archive ? "archived" : "draft", publishedAt: undefined,
    revision: randomUUID(), updatedAt: new Date().toISOString(),
  };
  try {
    await writeEntry(updated, [], target.revision);
    await recordActivity(user, archive ? "Archived entry" : "Restored draft", updated.title);
  } catch (error) {
    if (error instanceof EntryConflict) return { error: error.message };
    console.error("Studio archive update failed", error);
    return { error: "The entry could not be updated. Try again." };
  }
  revalidatePath("/", "layout");
  redirect(`${studioEntryHref(updated)}?saved=${updated.status}`);
}
