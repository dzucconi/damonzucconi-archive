import { ArchiveGrid } from "../../components/core/Page";
import { gql } from "urql";
import Link from "next/link";
import { Disclosure } from "../../components/core/Disclosure";
import { useRouter } from "next/router";
import { Joined, Prose, Stack } from "@auspices/iris";
import {
  Tombstone,
  TOMBSTONE_ARTWORK_FRAGMENT,
} from "../../components/pages/Tombstone";
import { UrlBar } from "../../components/pages/UrlBar";
import {
  ArtworkSlugsQuery,
  useArtworksShowQuery,
} from "../../generated/graphql";
import { Embed } from "../../components/pages/Embed";
import { PageLayout } from "../../components/layouts/PageLayout";
import { Back } from "../../components/core/Back";
import { Figure, FIGURE_IMAGE_FRAGMENT } from "../../components/pages/Figure";
import {
  Thumbnail,
  THUMBNAIL_IMAGE_FRAGMENT,
} from "../../components/pages/Thumbnail";
import { Loading } from "../../components/core/Loading";
import { Meta, META_IMAGE_FRAGMENT } from "../../components/core/Meta";
import { buildGetStaticProps, client, withUrql } from "../../lib/urql";
import {
  isAudioUrl,
  AudioPlayerList,
} from "../../components/pages/AudioPlayerList";
import { useMemo } from "react";
import {
  Resources,
  RESOURCES_ARTWORK_FRAGMENT,
} from "../../components/pages/Resources";

const ARTWORKS_SHOW_QUERY = gql`
  query ArtworksShowQuery($id: ID!) {
    artwork(id: $id) {
      ...Tombstone_artwork
      id
      slug
      src
      title
      year
      intent
      description(format: HTML)
      descriptionPlain: description(format: PLAIN)
      attachments {
        id
        url
        title
      }
      links(kind: DEFAULT, state: PUBLISHED) {
        title
        url
      }
      exhibitions(state: [SELECTED, PUBLISHED]) {
        slug
        title
        venue
        city
        year
      }
      ...Resources_artwork
      embeds {
        id
        html
      }
      images(state: [SELECTED, PUBLISHED]) {
        id
        ...Figure_image
        ...Thumbnail_image
      }
      metaImages: images(state: PUBLISHED, limit: 1) {
        ...Meta_image
      }
    }
  }
  ${TOMBSTONE_ARTWORK_FRAGMENT}
  ${RESOURCES_ARTWORK_FRAGMENT}
  ${FIGURE_IMAGE_FRAGMENT}
  ${THUMBNAIL_IMAGE_FRAGMENT}
  ${META_IMAGE_FRAGMENT}
`;

export const ArtworksShowPage = () => {
  const {
    query: { slug },
  } = useRouter();

  const [{ fetching, error, data }] = useArtworksShowQuery({
    variables: { id: `${slug}` },
  });

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const { artwork } = data;

  const figureZoomImages = useMemo(
    () => artwork.images.map((image) => image.zoom.srcs._1x),
    [artwork.images],
  );

  const thumbnailZoomImages = useMemo(
    () => artwork.images.map((image) => image.url),
    [artwork.images],
  );

  const audioTracks = useMemo(
    () =>
      [
        ...artwork.attachments.map((attachment) => ({
          id: `attachment:${attachment.id}`,
          title: attachment.title,
          url: attachment.url,
        })),
        ...artwork.links.map((link) => ({
          id: `link:${link.url}`,
          title: link.title,
          url: link.url,
        })),
      ].filter((track) => isAudioUrl(track.url)),
    [artwork.attachments, artwork.links],
  );

  const nonAudioAttachments = useMemo(
    () =>
      artwork.attachments.filter((attachment) => !isAudioUrl(attachment.url)),
    [artwork.attachments],
  );

  const nonAudioLinks = useMemo(
    () => artwork.links.filter((link) => !isAudioUrl(link.url)),
    [artwork.links],
  );

  return (
    <>
      <Meta
        title={`${artwork.title} (${artwork.year})`}
        description={artwork.descriptionPlain ?? ""}
        image={artwork.metaImages?.[0]?.resized?.urls?.src}
      />

      <Stack className="sections">
        <Joined direction="vertical" className="fit">
          <Back />

          <Tombstone artwork={artwork} />

          <Resources artwork={artwork} />
        </Joined>

        {artwork.exhibitions.length > 0 && (
          <Disclosure
            key={artwork.id}
            label={`Exhibited in (${artwork.exhibitions.length})`}
          >
            <Stack gap="small" style={{ marginTop: "1rem" }}>
              {artwork.exhibitions.map(({ slug, title, venue, city, year }) => (
                <Link key={slug} href={`/exhibitions/${slug}`}>
                  {[title, venue, city, year].filter(Boolean).join(", ")}
                </Link>
              ))}
            </Stack>
          </Disclosure>
        )}

        {artwork.src && (
          <Stack className="section">
            <div style={{ position: "relative" }}>
              <UrlBar href={artwork.src} target="_blank">
                {artwork.src}
              </UrlBar>

              <a
                className="open-work"
                href={artwork.src}
                target="_blank"
                tabIndex={-1}
              >
                Open work in new tab
              </a>
            </div>
          </Stack>
        )}

        {artwork.embeds.length > 0 && (
          <Stack className="section">
            {artwork.embeds.map((embed) => (
              <Embed key={embed.id} html={embed.html!} />
            ))}
          </Stack>
        )}

        {artwork.intent === "DEFAULT" && artwork.images.length > 0 && (
          <Stack className="section">
            {artwork.images.map((image, i) => {
              return (
                <Figure
                  key={image.id}
                  image={image}
                  zoomImages={figureZoomImages}
                  zoomIndex={i}
                />
              );
            })}
          </Stack>
        )}

        {artwork.intent === "CANONICAL" && artwork.images.length > 0 && (
          // Wrapped in <div> to prevent overflow on Mobile Safari
          <div>
            <ArchiveGrid>
              {artwork.images.map((image, i) => {
                return (
                  <Thumbnail
                    key={image.id}
                    image={image}
                    zoomImages={thumbnailZoomImages}
                    zoomIndex={i}
                  />
                );
              })}
            </ArchiveGrid>
          </div>
        )}

        {audioTracks.length > 0 && <AudioPlayerList tracks={audioTracks} />}

        {nonAudioAttachments.length > 0 && (
          <Stack gap="small">
            {nonAudioAttachments.map((attachment) => {
              return (
                <a
                  className="external work-link"
                  key={attachment.url}
                  href={attachment.url}
                  target="_blank"
                >
                  {attachment.title}
                </a>
              );
            })}
          </Stack>
        )}

        {nonAudioLinks.length > 0 && (
          <Stack style={{ gap: ".25rem" }}>
            {nonAudioLinks.map((link) => {
              return (
                <a
                  className="external work-link"
                  key={link.url}
                  href={link.url}
                  target="_blank"
                >
                  {link.title}
                </a>
              );
            })}
          </Stack>
        )}

        {artwork.description && (
          <Prose
            className="description"
            style={{
              textAlign:
                (artwork.descriptionPlain?.length ?? 0) > 99
                  ? "left"
                  : "center",
            }}
            dangerouslySetInnerHTML={{ __html: artwork.description }}
          />
        )}
      </Stack>
    </>
  );
};

ArtworksShowPage.getLayout = PageLayout;

export default withUrql(ArtworksShowPage);

export const getStaticProps = buildGetStaticProps((ctx) => [
  ARTWORKS_SHOW_QUERY,
  { id: ctx.params?.slug },
]);

const ARTWORK_SLUGS_QUERY = gql`
  query ArtworkSlugsQuery {
    artworks {
      slug
    }
  }
`;

export const getStaticPaths = async () => {
  const { data } = await client
    .query<ArtworkSlugsQuery>(ARTWORK_SLUGS_QUERY, {})
    .toPromise();

  const paths = (data?.artworks ?? []).flatMap(({ slug }) => {
    if (typeof slug !== "string" || slug.length === 0) {
      return [];
    }

    return [{ params: { slug } }];
  });

  return { paths, fallback: "blocking" };
};
