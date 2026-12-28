import { ArchiveGrid } from "../../../components/core/Page";
import { gql } from "urql";
import { useRouter } from "next/router";
import { FC } from "react";
import {
  ButtonLink,
  Cell,
  FileLink,
  Joined,
  Prose,
  Stack,
  Table,
  TableLink,
  Tag,
} from "@auspices/iris";
import {
  ArtworkResourcesSlugsQuery,
  useArtworksResourcesQuery,
} from "../../../generated/graphql";
import {
  Tombstone,
  TOMBSTONE_ARTWORK_FRAGMENT,
} from "../../../components/pages/Tombstone";
import { PageLayout } from "../../../components/layouts/PageLayout";
import { Back } from "../../../components/core/Back";
import { Loading } from "../../../components/core/Loading";
import { Meta } from "../../../components/core/Meta";
import { Preview } from "../../../components/pages/Preview";
import { DefinitionList } from "../../../components/core/DefinitionList";
import { buildGetStaticProps, client, withUrql } from "../../../lib/urql";
import { formatFileSize } from "../../../lib/formatFileSize";
import { prettifyUrl } from "../../../lib/prettifyUrl";

const ARTWORKS_RESOURCES_QUERY = gql`
  query ArtworksResourcesQuery($id: ID!) {
    artwork(id: $id) {
      ...Tombstone_artwork
      id
      slug
      title
      year
      state
      intent
      src
      created_at
      updated_at
      description(format: HTML)
      descriptionPlain: description(format: PLAIN)
      images(state: [DRAFT, SELECTED, PUBLISHED, ARCHIVED]) {
        id
        title
        state
        width
        height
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
      productionFiles: production_files(
        state: [DRAFT, SELECTED, PUBLISHED, ARCHIVED]
      ) {
        id
        title
        description
        file_name
        file_content_type
        file_content_length
        state
        url
      }
      allLinks: links(
        kind: [DEFAULT, CANONICAL, SOURCE]
        state: [DRAFT, SELECTED, PUBLISHED, ARCHIVED]
      ) {
        id
        title
        description
        kind
        state
        url
      }
      attachments {
        id
        title
        file_name
        file_type
        state
        url
      }
      embeds {
        id
      }
    }
  }
  ${TOMBSTONE_ARTWORK_FRAGMENT}
`;

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <h2 className="section-label">{children}</h2>
);
type DownloadButtonProps = {
  url: string;
};

const DownloadButton: FC<DownloadButtonProps> = ({ url }) => {
  return (
    <ButtonLink
      size="small"
      href={url}
      target="_blank"
      rel="noreferrer nofollow"
    >
      Download
    </ButtonLink>
  );
};

export const ArtworksResourcesPage = () => {
  const {
    query: { slug },
  } = useRouter();

  const [{ fetching, error, data }] = useArtworksResourcesQuery({
    variables: { id: `${slug}` },
  });

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const { artwork } = data;

  return (
    <>
      <Meta
        title={`${artwork.title} (${artwork.year}): Resources`}
        description={artwork.descriptionPlain ?? ""}
        noIndex
        noFollow={false}
      />

      <Stack className="sections">
        <Stack className="section fit">
          <Joined direction="vertical" className="fit">
            <Back href={`/artworks/${artwork.slug}`} />

            <Tombstone artwork={artwork} />
          </Joined>

          <DefinitionList
            className="resource-details"
            definitions={[
              { term: "ID", definition: artwork.id },
              {
                term: "Slug",
                definition: artwork.slug,
                href: `/artworks/${artwork.slug}`,
              },
              {
                term: "State",
                definition: (
                  <Cell size="small">
                    <Tag>{artwork.state}</Tag>
                  </Cell>
                ),
              },
              {
                term: "Intent",
                definition: (
                  <Cell size="small">
                    <Tag>{artwork.intent}</Tag>
                  </Cell>
                ),
              },
              artwork.src
                ? {
                    term: "Source",
                    definition: artwork.src,
                    href: artwork.src,
                    target: "_blank",
                  }
                : { term: "Source", definition: null },
              { term: "Created", definition: artwork.created_at },
              { term: "Updated", definition: artwork.updated_at },
              {
                term: "Label",
                definition: "Printable label",
                href: `/artworks/${artwork.slug}/label`,
              },
              {
                term: "Counts",
                definition: [
                  // Numbers are stringified so zero counts still render
                  { term: "Images", definition: `${artwork.images.length}` },
                  {
                    term: "Production files",
                    definition: `${artwork.productionFiles.length}`,
                  },
                  { term: "Links", definition: `${artwork.allLinks.length}` },
                  {
                    term: "Attachments",
                    definition: `${artwork.attachments.length}`,
                  },
                  { term: "Embeds", definition: `${artwork.embeds.length}` },
                ],
              },
            ]}
          />
        </Stack>

        {artwork.description && (
          <Stack style={{ gap: ".75rem" }}>
            <SectionLabel>Description</SectionLabel>

            <Prose
              className="description resource-description"
              dangerouslySetInnerHTML={{ __html: artwork.description }}
            />
          </Stack>
        )}

        {artwork.productionFiles.length > 0 && (
          <Stack style={{ gap: ".75rem" }}>
            <SectionLabel>
              Production files ({artwork.productionFiles.length})
            </SectionLabel>

            <div className="resource-table">
              <Table size="small">
                <thead>
                  <tr>
                    <th>title</th>
                    <th>file</th>
                    <th>type</th>
                    <th>size</th>
                    <th className="wide-only">state</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {artwork.productionFiles.map((file) => (
                    <tr key={file.id}>
                      <td>
                        <TableLink
                          href={file.url}
                          target="_blank"
                          rel="noreferrer nofollow"
                        >
                          {file.title}
                          {file.description && (
                            <span className="secondary">
                              {" "}
                              — {file.description}
                            </span>
                          )}
                        </TableLink>
                      </td>
                      <td>
                        <TableLink
                          href={file.url}
                          target="_blank"
                          rel="noreferrer nofollow"
                          style={{ overflowWrap: "anywhere" }}
                        >
                          {file.file_name}
                        </TableLink>
                      </td>
                      <td>{file.file_content_type ?? "—"}</td>
                      <td>{formatFileSize(file.file_content_length)}</td>
                      <td className="wide-only">
                        <Tag>{file.state}</Tag>
                      </td>
                      <td>
                        <DownloadButton url={file.url} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Stack>
        )}

        {artwork.allLinks.length > 0 && (
          <Stack style={{ gap: ".75rem" }}>
            <SectionLabel>Links ({artwork.allLinks.length})</SectionLabel>

            <div className="resource-table">
              <Table size="small">
                <thead>
                  <tr>
                    <th>title</th>
                    <th>url</th>
                    <th>kind</th>
                    <th className="wide-only">state</th>
                  </tr>
                </thead>

                <tbody>
                  {artwork.allLinks.map((link) => (
                    <tr key={link.id}>
                      <td>
                        {link.title}
                        {link.description && (
                          <span className="secondary">
                            {" "}
                            — {link.description}
                          </span>
                        )}
                      </td>
                      <td>
                        <TableLink
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ overflowWrap: "anywhere" }}
                        >
                          {prettifyUrl(link.url)}
                        </TableLink>
                      </td>
                      <td>
                        <Tag>{link.kind}</Tag>
                      </td>
                      <td className="wide-only">
                        <Tag>{link.state}</Tag>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Stack>
        )}

        {artwork.attachments.length > 0 && (
          <Stack style={{ gap: ".75rem" }}>
            <SectionLabel>
              Attachments ({artwork.attachments.length})
            </SectionLabel>

            <div className="resource-table">
              <Table size="small">
                <thead>
                  <tr>
                    <th>title</th>
                    <th>file</th>
                    <th>type</th>
                    <th className="wide-only">state</th>
                  </tr>
                </thead>

                <tbody>
                  {artwork.attachments.map((attachment) => (
                    <tr key={attachment.id}>
                      <td>
                        <TableLink
                          href={attachment.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {attachment.title ?? attachment.file_name}
                        </TableLink>
                      </td>
                      <td>{attachment.file_name}</td>
                      <td>{attachment.file_type}</td>
                      <td className="wide-only">
                        <Tag>{attachment.state}</Tag>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Stack>
        )}

        {artwork.images.length > 0 && (
          <Stack style={{ gap: ".75rem" }}>
            <SectionLabel>Images ({artwork.images.length})</SectionLabel>

            <div>
              <ArchiveGrid>
                {artwork.images.map((image) => (
                  <FileLink
                    key={image.id}
                    href={image.url}
                    target="_blank"
                    rel="noreferrer"
                    label={image.title || "Untitled"}
                    meta={[`${image.width}×${image.height}`, image.state].join(
                      " · ",
                    )}
                  >
                    <Preview image={image} alt={image.title ?? ""} />
                  </FileLink>
                ))}
              </ArchiveGrid>
            </div>
          </Stack>
        )}
      </Stack>
    </>
  );
};

ArtworksResourcesPage.getLayout = PageLayout;

export default withUrql(ArtworksResourcesPage);

export const getStaticProps = buildGetStaticProps((ctx) => [
  ARTWORKS_RESOURCES_QUERY,
  { id: ctx.params?.slug },
]);

const ARTWORK_RESOURCES_SLUGS_QUERY = gql`
  query ArtworkResourcesSlugsQuery {
    artworks {
      slug
    }
  }
`;

export const getStaticPaths = async () => {
  const { data } = await client
    .query<ArtworkResourcesSlugsQuery>(ARTWORK_RESOURCES_SLUGS_QUERY, {})
    .toPromise();

  const paths = (data?.artworks ?? []).flatMap(({ slug }) => {
    if (typeof slug !== "string" || slug.length === 0) {
      return [];
    }

    return [{ params: { slug } }];
  });

  return { paths, fallback: "blocking" };
};
