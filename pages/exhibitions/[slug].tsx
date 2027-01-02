import {
  Attachments,
  ATTACHMENT_FILE_FRAGMENT,
} from "../../components/pages/Attachments";
import { exhibitionMeta, datedTitle, isPublic } from "../../lib/seo";
import { LinksDropdown } from "../../components/pages/LinksDropdown";
import { ArchiveGrid } from "../../components/core/Page";
import { PageLayout } from "../../components/layouts/PageLayout";
import { useRouter } from "next/router";
import {
  useExhibitionsShowQuery,
  ExhibitionSlugsQuery,
} from "../../generated/graphql";
import { DefinitionList } from "../../components/core/DefinitionList";
import {
  Button,
  ButtonLink,
  Cell,
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
  Icon,
  Joined,
  Prose,
  Stack,
} from "@auspices/iris";
import { Back } from "../../components/core/Back";
import {
  Thumbnail,
  THUMBNAIL_IMAGE_FRAGMENT,
} from "../../components/pages/Thumbnail";
import {
  ThumbnailArtwork,
  THUMBNAIL_ARTWORK_FRAGMENT,
} from "../../components/pages/ThumbnailArtwork";
import { Loading } from "../../components/core/Loading";
import { Meta, META_IMAGE_FRAGMENT } from "../../components/core/Meta";
import { gql } from "urql";
import { buildGetStaticProps, client, withUrql } from "../../lib/urql";
import { ReactNode } from "react";

const EXHIBITIONS_SHOW_QUERY = gql`
  query ExhibitionsShowQuery($id: ID!) {
    exhibition(id: $id) {
      slug
      state
      country
      startISO: start_date(format: "%Y-%m-%d")
      endISO: end_date(format: "%Y-%m-%d")
      title
      venue
      city
      year
      start_date(format: "%B %e")
      end_date(format: "%B %e")
      start_year: start_date(format: "%Y")
      end_year: end_date(format: "%Y")
      external_url
      attachments(state: [SELECTED, PUBLISHED]) {
        ...Attachment_file
      }
      links(state: [SELECTED, PUBLISHED]) {
        id
        title
        url
        description
      }
      description(format: HTML)
      descriptionPlain: description(format: PLAIN)
      curators {
        id
        name
        website_url
      }
      artists {
        id
        name
        website_url
      }
      artworks(state: [SELECTED, PUBLISHED]) {
        id
        ...ThumbnailArtwork_artwork
      }
      images(state: [SELECTED, PUBLISHED]) {
        id
        ...Thumbnail_image
        display: resized(width: 1200, height: 1200) {
          srcs: urls {
            _1x
          }
        }
      }
      metaImages: images(state: [SELECTED, PUBLISHED], limit: 1) {
        ...Meta_image
      }
    }
  }
  ${ATTACHMENT_FILE_FRAGMENT}
  ${THUMBNAIL_ARTWORK_FRAGMENT}
  ${THUMBNAIL_IMAGE_FRAGMENT}
  ${META_IMAGE_FRAGMENT}
`;

const isPresent = (value?: string | number | null): value is string | number =>
  value !== null && value !== undefined && `${value}` !== "";

const formatExhibitionDates = (exhibition: {
  start_date?: string | null;
  end_date?: string | null;
  start_year?: string | null;
  end_year?: string | null;
  year?: number | null;
}) => {
  const { start_date, end_date, start_year, end_year, year } = exhibition;

  if (isPresent(start_date) && isPresent(end_date)) {
    const start =
      start_year !== end_year && isPresent(start_year)
        ? `${start_date}, ${start_year}`
        : start_date;
    const end = isPresent(end_year) ? `${end_date}, ${end_year}` : end_date;

    return `${start} – ${end}`;
  }

  if (isPresent(start_date)) {
    return isPresent(start_year) ? `${start_date}, ${start_year}` : start_date;
  }

  if (isPresent(end_date)) {
    return isPresent(end_year) ? `${end_date}, ${end_year}` : end_date;
  }

  if (isPresent(year)) {
    return `${year}`;
  }

  return undefined;
};

const peopleDefinition = (
  term: string,
  people: { id: string; name: string; website_url?: string | null }[],
): { term: string; definition: ReactNode }[] => {
  if (people.length === 0) return [];

  return [
    {
      term: people.length === 1 ? term : `${term}s`,
      definition: (
        <Joined direction="vertical">
          {people.map((person) =>
            person.website_url ? (
              <ButtonLink
                className="definition-link"
                key={person.id}
                href={person.website_url}
                target="_blank"
              >
                {person.name}
              </ButtonLink>
            ) : (
              <Cell key={person.id}>{person.name}</Cell>
            ),
          )}
        </Joined>
      ),
    },
  ];
};

const ExhibitionsShowPage = () => {
  const {
    query: { slug },
  } = useRouter();

  const [{ fetching, error, data }] = useExhibitionsShowQuery({
    variables: { id: `${slug}` },
    // skip: !slug, // TODO
  });

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const { exhibition } = data;
  const links = exhibition.links.filter(({ url }) => /^https?:\/\//i.test(url));
  const website = exhibition.external_url?.trim();
  if (
    website &&
    /^https?:\/\//i.test(website) &&
    !links.some(({ url }) => url === website)
  ) {
    links.unshift({
      id: "website",
      title: exhibition.venue || "Exhibition website",
      url: website,
    });
  }
  const zoomImages = exhibition.images.map((image) => image.url);

  return (
    <>
      <Meta
        {...exhibitionMeta(exhibition)}
        noIndex={!isPublic(exhibition.state)}
      />

      <Stack className="sections">
        <Joined direction="vertical" className="fit">
          <Back href="/exhibitions" />

          <DefinitionList
            definitions={[
              { term: "Title", definition: exhibition.title },
              {
                term: "Venue",
                definition: exhibition.venue,
                href: exhibition.external_url!,
                target: "_blank",
              },
              { term: "City", definition: exhibition.city },
              { term: "Dates", definition: formatExhibitionDates(exhibition) },
              ...peopleDefinition("Curator", exhibition.curators),
              ...(exhibition.artists.length > 1
                ? peopleDefinition("Artist", exhibition.artists)
                : []),
            ]}
          />
          {links.length > 0 && <LinksDropdown term="Links" resources={links} />}
        </Joined>

        {exhibition.description && (
          <Prose
            className="description"
            dangerouslySetInnerHTML={{ __html: exhibition.description }}
          />
        )}

        <Attachments attachments={exhibition.attachments} />

        {exhibition.images.length > 0 && (
          <ArchiveGrid>
            {exhibition.images.map((image, i) => {
              return (
                <Thumbnail
                  key={image.id}
                  image={image}
                  fallbackAlt={datedTitle(exhibition.title, exhibition.year)}
                  zoomImages={zoomImages}
                  zoomIndex={i}
                />
              );
            })}
          </ArchiveGrid>
        )}

        {exhibition.artworks.length > 0 && (
          <Disclosure key={String(slug)}>
            <DisclosureTrigger asChild>
              <Button size="small">
                Works exhibited ({exhibition.artworks.length})
                <Icon name="down" />
              </Button>
            </DisclosureTrigger>
            <DisclosureContent keepMounted className="exhibited-works">
              <ArchiveGrid>
                {exhibition.artworks.map((artwork) => (
                  <ThumbnailArtwork key={artwork.id} artwork={artwork} />
                ))}
              </ArchiveGrid>
            </DisclosureContent>
          </Disclosure>
        )}
      </Stack>
    </>
  );
};

ExhibitionsShowPage.getLayout = PageLayout;

export default withUrql(ExhibitionsShowPage);

export const getStaticProps = buildGetStaticProps((ctx) => [
  EXHIBITIONS_SHOW_QUERY,
  { id: ctx.params?.slug },
]);

const EXHIBITION_SLUGS_QUERY = gql`
  query ExhibitionSlugsQuery {
    exhibitions {
      slug
    }
  }
`;

export const getStaticPaths = async () => {
  const { data } = await client
    .query<ExhibitionSlugsQuery>(EXHIBITION_SLUGS_QUERY, {})
    .toPromise();

  const paths = (data?.exhibitions ?? []).flatMap(({ slug }) => {
    if (typeof slug !== "string" || slug.length === 0) {
      return [];
    }

    return [{ params: { slug } }];
  });

  return { paths, fallback: "blocking" };
};
