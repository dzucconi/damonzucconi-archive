import previews from "../generated/previews.json";

const byId: Record<string, string> = previews;

export function previewSrc(id: string) {
  const data = byId[id];
  return data ? `data:image/webp;base64,${data}` : undefined;
}
