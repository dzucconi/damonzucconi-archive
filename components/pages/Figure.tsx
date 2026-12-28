import { gql } from "urql";
import { Image, PlainButton } from "@auspices/iris";
import { FC } from "react";
import { Figure_ImageFragment } from "../../generated/graphql";
import { ImageActions } from "../core/ImageActions";
import { useZoom } from "../core/useZoom";

export const FIGURE_IMAGE_FRAGMENT = gql`
  fragment Figure_image on Image {
    id
    width
    height
    url
    title
    description
    placeholder: resized(width: 50, height: 50, blur: 10) {
      urls {
        src: _1x
      }
    }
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
  zoomImages?: string[];
  zoomIndex?: number;
};

export const Figure: FC<FigureProps> = ({
  image,
  zoomImages,
  zoomIndex = 0,
}) => {
  const { zoomComponent, openZoom: handleClick } = useZoom({
    srcs: zoomImages,
    src: image.zoom.srcs._1x,
    initialIndex: zoomIndex,
  });

  return (
    <>
      {zoomComponent}
      <ImageActions image={image} maxWidth={image.display.width}>
        <PlainButton
          className="figure"
          aria-label="Zoom image"
          onClick={handleClick}
        >
          <Image
            indicator
            placeholder={image.placeholder.urls.src}
            src={image.display.srcs._1x}
            srcSet={image.display.srcs._2x + " 2x"}
            width={image.display.width}
            height={image.display.height}
            alt={image.title ?? image.description ?? ""}
          />
        </PlainButton>
      </ImageActions>{" "}
    </>
  );
};
