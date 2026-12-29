import { createContext, useContext } from "react";

export const PagePreviews = createContext<Record<string, string>>({});

export function usePreviewSrc(id: string) {
  const data = useContext(PagePreviews)[id];
  return data ? `data:image/webp;base64,${data}` : undefined;
}
