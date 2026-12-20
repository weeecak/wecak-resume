import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { headers } from "next/headers";
import { collections, slugPattern, type Collection, type StudioEntry } from "./schema";

const root = path.join(process.cwd(), ".portfolio-cms");
const localHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i;
export const imageFilePattern = /^[a-f0-9-]{36}\.(?:webp|png|jpg)$/;

export async function studioAvailable() {
  if (process.env.NODE_ENV !== "development") return false;
  return localHost.test((await headers()).get("host") ?? "");
}

function directory(collection: Collection, slug: string) {
  return path.join(root, collection, slug);
}

export async function readEntry(collection: Collection, slug: string): Promise<StudioEntry | null> {
  if (slug.length > 72 || !slugPattern.test(slug)) return null;
  try {
    return JSON.parse(await readFile(path.join(directory(collection, slug), "entry.json"), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function listEntries(collection?: Collection): Promise<StudioEntry[]> {
  const groups = collection ? [collection] : (Object.keys(collections) as Collection[]);
  const entries = await Promise.all(groups.map(async group => {
    const files = await readdir(path.join(root, group), { withFileTypes: true }).catch(error => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    return Promise.all(files.filter(file => file.isDirectory()).map(file => readEntry(group, file.name)));
  }));
  return entries.flat().filter(entry => entry !== null).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function publishedEntries(collection: Collection) {
  if (!(await studioAvailable())) return [];
  return (await listEntries(collection)).filter(entry => entry.status === "published");
}

export async function publishedEntry(collection: Collection, slug: string) {
  if (!(await studioAvailable())) return null;
  const entry = await readEntry(collection, slug);
  return entry?.status === "published" ? entry : null;
}

type Upload = { file: string; bytes: Buffer };

let pendingWrite = Promise.resolve();

export class EntryConflict extends Error {}

export function writeEntry(entry: StudioEntry, uploads: Upload[], expectedRevision: string | undefined) {
  const write = pendingWrite.then(async () => {
    const existing = await readEntry(entry.collection, entry.slug);
    if (existing?.revision !== expectedRevision) {
      throw new EntryConflict(existing && expectedRevision
        ? "This entry was edited in another tab. Copy your changes, then reload the editor."
        : "This URL already exists. Choose another title or URL.");
    }
    const folder = directory(entry.collection, entry.slug);
    await mkdir(folder, { recursive: true, mode: 0o700 });

    const temporaryEntry = path.join(folder, `${randomUUID()}.tmp`);
    const written: string[] = [];
    try {
      for (const upload of uploads) {
        const target = path.join(folder, upload.file);
        await writeFile(target, upload.bytes, { flag: "wx", mode: 0o600 });
        written.push(target);
      }
      await writeFile(temporaryEntry, JSON.stringify(entry, null, 2) + "\n", { flag: "wx", mode: 0o600 });
      await rename(temporaryEntry, path.join(folder, "entry.json"));
    } catch (error) {
      await Promise.allSettled([...written, temporaryEntry].map(file => rm(file, { force: true })));
      throw error;
    }
    const retained = new Set([entry.cover?.file, ...entry.sections.map(section => section.image?.file)]);
    const retired = existing && [existing.cover?.file, ...existing.sections.map(section => section.image?.file)];
    if (retired) {
      await Promise.allSettled(retired.flatMap(file => file && imageFilePattern.test(file) && !retained.has(file)
        ? [rm(path.join(folder, file), { force: true })] : []));
    }
  });
  pendingWrite = write.catch(() => {});
  return write;
}

export async function readImage(entry: StudioEntry, file: string) {
  if (!imageFilePattern.test(file)) return null;
  const images = [entry.cover, ...entry.sections.map(section => section.image)];
  if (!images.some(image => image?.file === file)) return null;
  try {
    return await readFile(path.join(directory(entry.collection, entry.slug), file));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
