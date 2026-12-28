import { gql } from "urql";
import { FC } from "react";
import { LinksDropdown } from "./LinksDropdown";
import { Resources_ArtworkFragment } from "../../generated/graphql";
import { formatFileSize } from "../../lib/formatFileSize";

export const RESOURCES_ARTWORK_FRAGMENT = gql`
  fragment Resources_artwork on Artwork {
    productionFiles: production_files(state: PUBLISHED) {
      id
      title
      description
      file_content_length
      url
    }
    sourceLinks: links(kind: SOURCE, state: PUBLISHED) {
      id
      title
      description
      url
    }
  }
`;

type ResourcesProps = {
  artwork: Resources_ArtworkFragment;
};

export const Resources: FC<ResourcesProps> = ({ artwork }) => {
  const resources = [
    ...artwork.productionFiles.map((file) => ({
      id: `production:${file.id}`,
      title: file.title,
      description: file.description,
      size: formatFileSize(file.file_content_length),
      url: file.url,
      noFollow: true,
    })),
    ...artwork.sourceLinks.map((link) => ({
      id: `source:${link.id}`,
      title: link.title,
      description: link.description,
      size: null,
      url: link.url,
      noFollow: false,
    })),
  ];

  return <LinksDropdown term="Resources" resources={resources} />;
};
