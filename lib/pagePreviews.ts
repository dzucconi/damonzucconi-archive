import sharp from "sharp";
import snapshot from "../generated/previews.json";

const built: Record<string, string> = snapshot;
const cache = new Map<string, string>();

// Only send previews for images in this page's query. A resource page can
// include unpublished images which must stay out of the public snapshot.
function collect(value: unknown, sources: Map<string, string>) {
  if (!value || typeof value !== "object") return;
  if ("__typename" in value && value.__typename === "Image") {
    if (!("id" in value) || typeof value.id !== "string") return;
    const size =
      "thumb" in value
        ? value.thumb
        : "resized" in value
          ? value.resized
          : null;
    if (!size || typeof size !== "object") return;
    const urls = "srcs" in size ? size.srcs : "urls" in size ? size.urls : null;
    if (
      urls &&
      typeof urls === "object" &&
      "_1x" in urls &&
      typeof urls._1x === "string"
    ) {
      sources.set(value.id, urls._1x);
    }
    return;
  }
  for (const child of Object.values(value)) collect(child, sources);
}

async function generate(src: string, signal: AbortSignal) {
  if (new URL(src).origin !== "https://d3tavphozk3yvf.cloudfront.net") return;
  const response = await fetch(src, { signal, redirect: "error" });
  if (!response.ok) throw new Error(String(response.status));
  const bytes = await sharp(await response.arrayBuffer())
    .resize(12, 12, { fit: "inside" })
    .blur(1.5)
    .webp({ quality: 50 })
    .toBuffer();
  return bytes.toString("base64");
}

export async function pagePreviews(data: unknown) {
  const sources = new Map<string, string>();
  collect(data, sources);
  const previews: Record<string, string> = {};
  const missing = [];
  for (const [id, src] of sources) {
    const preview = built[id] ?? cache.get(src);
    if (preview) previews[id] = preview;
    else missing.push([id, src]);
  }

  // Bound the total wait on a cold server. A CDN failure must not break a page.
  const signal = AbortSignal.timeout(5000);
  const queue = missing.values();
  async function worker() {
    for (const [id, src] of queue) {
      if (signal.aborted) return;
      try {
        const preview = await generate(src, signal);
        if (preview) {
          previews[id] = preview;
          if (cache.size >= 512) cache.delete(cache.keys().next().value!);
          cache.set(src, preview);
        }
      } catch (error) {
        console.warn("Preview unavailable", id, error);
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(missing.length, 6) }, worker),
  );
  return previews;
}
