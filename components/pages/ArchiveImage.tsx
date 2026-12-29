import { Image, type ImageProps } from "@auspices/iris";
import { useCallback, useState } from "react";
import { usePreviewSrc } from "../../lib/previewSrc";

type ArchiveImageProps = Omit<ImageProps, "placeholder" | "ref"> & {
  imageId: string;
};

export function ArchiveImage({
  imageId,
  indicator,
  ...props
}: ArchiveImageProps) {
  const preview = usePreviewSrc(imageId);
  // Iris handles later load events. A cached image may finish before hydration.
  const [complete, setComplete] = useState(false);
  const checkImage = useCallback((image: HTMLImageElement | null) => {
    if (image) setComplete(image.complete && image.naturalWidth > 0);
  }, []);

  return (
    <Image
      {...props}
      ref={checkImage}
      placeholder={complete ? undefined : preview}
      indicator={indicator && !complete}
    />
  );
}
