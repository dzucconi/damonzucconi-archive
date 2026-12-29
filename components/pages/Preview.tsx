import { ArchiveImage } from "./ArchiveImage";
import { Placeholder } from "@auspices/iris";

type Sources = { _1x: string; _2x: string; _3x: string };
type Size = { width: number; height: number };
type PreviewProps = {
  image?: { placeholder?: string | null } & (
    { resized: Size & { urls: Sources } } | { thumb: Size & { srcs: Sources } }
  );
  alt: string;
};

export function Preview({ image, alt }: PreviewProps) {
  if (!image) return <Placeholder className="missing-image" aria-label={alt} />;
  const size = "thumb" in image ? image.thumb : image.resized;
  const src = "urls" in size ? size.urls : size.srcs;
  return (
    <ArchiveImage
      placeholder={image.placeholder ?? undefined}
      src={src._1x}
      srcSet={[src._1x + " 1x", src._2x + " 2x", src._3x + " 3x"].join(", ")}
      width={size.width}
      height={size.height}
      alt={alt}
      loading="lazy"
    />
  );
}
