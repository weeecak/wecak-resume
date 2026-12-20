import type { EntryStatus } from "./access";

export const collections = {
  notes: { label: "Notes", singular: "Note", description: "Articles and personal writing" },
  work: { label: "Work", singular: "Project", description: "Portfolio case studies" },
  fun: { label: "Fun", singular: "Exploration", description: "Design experiments and concepts" },
} as const;

export type Collection = keyof typeof collections;

export function isCollection(value: string): value is Collection {
  return Object.hasOwn(collections, value);
}

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const maxSections = 12;
export const maxImageSize = 5 * 1024 * 1024;
export const maxUploadSize = 16 * 1024 * 1024;

export type StudioImage = { file: string; alt: string };
export type StudioSection = { title: string; body: string; image?: StudioImage };
export type StudioEntry = {
  collection: Collection;
  slug: string;
  title: string;
  summary: string;
  body: string;
  role: string;
  externalUrl: string;
  cover?: StudioImage;
  sections: StudioSection[];
  status: EntryStatus;
  updatedAt: string;
  publishedAt?: string;
  revision: string;
};

export function publicEntryHref(entry: Pick<StudioEntry, "collection" | "slug">) {
  return `/${entry.collection}/${entry.slug}`;
}

export function studioEntryHref(entry: Pick<StudioEntry, "collection" | "slug">) {
  return `/studio/${entry.collection}/${entry.slug}`;
}

export function studioImageHref(entry: Pick<StudioEntry, "collection" | "slug">, image: StudioImage) {
  return `/api/studio-media/${entry.collection}/${entry.slug}/${image.file}`;
}
