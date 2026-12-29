import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const output = new URL("../generated/previews.json", import.meta.url);
const previous = JSON.parse(await readFile(output, "utf8").catch(() => "{}"));
const response = await fetch(
  process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT ||
    "https://api.damonzucconi.com/graph",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `
        fragment Preview on Image {
          id
          resized(width: 50, height: 50, blur: 10) { urls { _1x } }
        }
        query PublicPreviews {
          artworks(state: [SELECTED, PUBLISHED]) {
            images(state: [SELECTED, PUBLISHED]) { ...Preview }
          }
          exhibitions(state: [SELECTED, PUBLISHED]) {
            images(state: [SELECTED, PUBLISHED]) { ...Preview }
          }
        }
      `,
    }),
  },
);
if (!response.ok) throw new Error(`Preview query failed (${response.status})`);
const { data, errors } = await response.json();
if (errors?.length) throw new Error(errors[0].message);

const images = [...data.artworks, ...data.exhibitions].flatMap(
  (row) => row.images,
);
const previews = {};
async function generate() {
  while (images.length) {
    const { id, resized } = images.pop();
    if (previous[id] && !process.argv.includes("--refresh")) {
      previews[id] = previous[id];
      continue;
    }
    try {
      const res = await fetch(resized.urls._1x, {
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(String(res.status));
      const bytes = await sharp(await res.arrayBuffer())
        .resize(12, 12, { fit: "inside" })
        .webp({ quality: 50 })
        .toBuffer();
      previews[id] = bytes.toString("base64");
    } catch (error) {
      console.warn("Preview skipped", id, error.message);
      if (previous[id]) previews[id] = previous[id];
    }
  }
}

await Promise.all(Array.from({ length: 8 }, generate));
const ids = Object.keys(previews).sort();
await writeFile(output, JSON.stringify(previews, ids, 2) + "\n");
console.log(`Generated ${ids.length} previews`);
