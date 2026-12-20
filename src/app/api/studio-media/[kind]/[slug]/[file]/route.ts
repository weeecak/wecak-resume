import { isCollection } from "@/lib/studio/schema";
import { readEntry, readImage, studioAvailable } from "@/lib/studio/store";
import { currentStudioUser } from "@/lib/studio/session";

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string; slug: string; file: string }> }) {
  const { kind, slug, file } = await params;
  if (!isCollection(kind) || !(await studioAvailable())) return new Response(null, { status: 404 });
  const entry = await readEntry(kind, slug);
  if (entry && entry.status !== "published") {
    const user = await currentStudioUser();
    if (!user || user.needsPasswordChange) return new Response(null, { status: 404 });
  }
  const image = entry && await readImage(entry, file);
  if (!image) return new Response(null, { status: 404 });
  const format = file.endsWith(".jpg") ? "jpeg" : file.split(".").pop();
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": `image/${format}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
