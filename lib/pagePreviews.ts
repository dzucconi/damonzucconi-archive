import { decode, isBlurhashValid } from "blurhash";
import sharp from "sharp";

// Render only this page's placeholders, before the browser loads any scripts.
async function render(hash: string) {
  if (!isBlurhashValid(hash).result) return;
  try {
    const width = 12;
    const height = 12;
    const pixels = decode(hash, width, height);
    const bytes = await sharp(Buffer.from(pixels), {
      raw: { width, height, channels: 4 },
    })
      .webp({ quality: 50 })
      .toBuffer();
    return bytes.toString("base64");
  } catch {
    // A malformed placeholder must not prevent the original from loading.
    return;
  }
}

export async function pagePreviews(data: unknown) {
  const hashes = new Map<string, string>();
  function collect(value: unknown) {
    if (!value || typeof value !== "object") return;
    if ("__typename" in value && value.__typename === "Image") {
      if (
        "id" in value &&
        typeof value.id === "string" &&
        "blurhash" in value &&
        typeof value.blurhash === "string"
      ) {
        hashes.set(value.id, value.blurhash);
      }
      return;
    }
    for (const child of Object.values(value)) collect(child);
  }
  collect(data);

  const previews: Record<string, string> = {};
  await Promise.all(
    Array.from(hashes, async ([id, hash]) => {
      const preview = await render(hash);
      if (preview) previews[id] = preview;
    }),
  );
  return previews;
}
