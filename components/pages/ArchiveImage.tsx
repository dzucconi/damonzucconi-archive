import { Image, type ImageProps } from "@auspices/iris";
import { useCallback, useState } from "react";

export function ArchiveImage({
  placeholder,
  indicator,
  ...props
}: Omit<ImageProps, "ref">) {
  // Iris handles later load events. A cached image may finish before hydration.
  const [complete, setComplete] = useState(false);
  const checkImage = useCallback((image: HTMLImageElement | null) => {
    if (image) setComplete(image.complete && image.naturalWidth > 0);
  }, []);

  return (
    <Image
      {...props}
      ref={checkImage}
      placeholder={complete ? undefined : placeholder}
      indicator={indicator && !complete}
    />
  );
}
