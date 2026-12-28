import { FileLink } from "@auspices/iris";
import Link from "next/link";
import { FC } from "react";
import { Preview } from "./Preview";
import { gql } from "urql";
import type {
  ThumbnailArtwork_ArtworkFragment,
  ThumbnailArtwork_PriceFragment,
} from "../../generated/graphql";

export const THUMBNAIL_ARTWORK_FRAGMENT = gql`
  fragment ThumbnailArtwork_artwork on Artwork {
    id
    slug
    title
    material
    year
    images(limit: 1, state: PUBLISHED) {
      placeholder: resized(width: 50, height: 50, blur: 10) {
        urls {
          src: _1x
        }
      }
      resized(width: 200, height: 200) {
        width
        height
        urls {
          _1x
          _2x
          _3x
        }
      }
    }
  }
`;

export const THUMBNAIL_ARTWORK_PRICE_FRAGMENT = gql`
  fragment ThumbnailArtwork_price on Price {
    amount
    was
  }
`;

type ThumbnailArtworkProps = {
  artwork: ThumbnailArtwork_ArtworkFragment;
  price?: ThumbnailArtwork_PriceFragment | null;
};

export const ThumbnailArtwork: FC<ThumbnailArtworkProps> = ({
  artwork,
  price,
}) => {
  const [image] = artwork.images;

  return (
    <Link
      key={artwork.id}
      href={`/artworks/${artwork.slug}`}
      passHref
      legacyBehavior
    >
      <FileLink
        aria-label={`${artwork.title}; ${artwork.material} (${artwork.year})`}
        label={artwork.title}
        meta={artwork.year}
      >
        {price && (
          <span className="price">
            {price.was && <s>{price.was}</s>} {price.amount}
          </span>
        )}
        <Preview image={image} alt={artwork.title} />
      </FileLink>
    </Link>
  );
};
