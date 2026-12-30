import { ArchiveImage } from "./ArchiveImage";
import { gql } from "urql";
import { PlainButton } from "@auspices/iris";
import { FC } from "react";
import { Figure_ImageFragment } from "../../generated/graphql";
import { ImageActions } from "../core/ImageActions";
import { useZoom } from "../core/useZoom";

export const FIGURE_IMAGE_FRAGMENT = gql`
  fragment Figure_image on Image {
    placeholder
    id
    width
    height
    url
    title
    description
    display: resized(width: 1200, height: 1200) {
      width
      height
      srcs: urls {
        _1x
        _2x
      }
    }
    zoom: resized(width: 4000, height: 4000, quality: 60) {
      srcs: urls {
        _1x
      }
    }
  }
`;

type FigureProps = {
  image: Figure_ImageFragment;
  fallbackAlt: string;
  zoomImages?: string[];
  zoomIndex?: number;
};

export const Figure: FC<FigureProps> = ({
  image,
  fallbackAlt,
  zoomImages,
  zoomIndex = 0,
}) => {
  const { zoomComponent, openZoom: handleClick } = useZoom({
    srcs: zoomImages,
    src: image.zoom.srcs._1x,
    initialIndex: zoomIndex,
  });

  const title = image.title?.trim();
  const description = image.description?.trim();

  return (
    <figure style={{ maxWidth: image.display.width }}>
      {zoomComponent}
      <ImageActions image={image}>
        <PlainButton
          className="figure"
          aria-label="Zoom image"
          onClick={handleClick}
        >
          <ArchiveImage
            indicator
            placeholder={image.placeholder ?? undefined}
            src={image.display.srcs._1x}
            srcSet={image.display.srcs._2x + " 2x"}
            width={image.display.width}
            height={image.display.height}
            alt={title || description || fallbackAlt}
          />
        </PlainButton>
      </ImageActions>
      {(title || description) && (
        <figcaption className="figure-caption" data-iris-size="xsmall">
          {title}
          {description && <div className="secondary">{description}</div>}
        </figcaption>
      )}
    </figure>
  );
};
