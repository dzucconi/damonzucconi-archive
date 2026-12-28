import { Preview } from "./Preview";
import { gql } from "urql";
import { FileTile } from "@auspices/iris";
import { FC } from "react";
import { Thumbnail_ImageFragment } from "../../generated/graphql";
import { useZoom } from "../core/useZoom";
import { ContextMenu } from "../core/ContextMenu";
import { useHover } from "./useHover";

export const THUMBNAIL_IMAGE_FRAGMENT = gql`
  fragment Thumbnail_image on Image {
    width
    height
    title
    description
    url
    placeholder: resized(width: 50, height: 50, blur: 10) {
      urls {
        src: _1x
      }
    }
    thumb: resized(width: 200, height: 200) {
      width
      height
      srcs: urls {
        _1x
        _2x
        _3x
      }
    }
  }
`;

type ThumbnailProps = {
  image: Thumbnail_ImageFragment;
  zoomImages?: string[];
  zoomIndex?: number;
};

export const Thumbnail: FC<ThumbnailProps> = ({
  image,
  zoomImages,
  zoomIndex = 0,
}) => {
  const { zoomComponent, openZoom: handleClick } = useZoom({
    srcs: zoomImages,
    src: image.url,
    initialIndex: zoomIndex,
  });
  const {
    mode,
    handleMouseEnter,
    handleMouseLeave,
    handleOpen,
    handleClose,
    touch,
  } = useHover();

  return (
    <>
      {zoomComponent}

      <div
        className="image-frame"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <FileTile
          label={image.title ?? ""}
          meta={image.description || `${image.width}×${image.height}`}
          onClick={handleClick}
        >
          <Preview image={image} alt={image.title ?? ""} />
        </FileTile>
        {!touch && mode !== "Resting" && (
          <ContextMenu
            image={image}
            onOpen={handleOpen}
            onClose={handleClose}
          />
        )}
      </div>
    </>
  );
};
