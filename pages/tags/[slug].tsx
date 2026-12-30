import { isPublic } from "../../lib/seo";
import { ArchiveGrid } from "../../components/core/Page";
import { gql } from "urql";
import { useRouter } from "next/router";
import { Joined, Prose, Stack } from "@auspices/iris";
import {
  VisibilityEnum,
  TagSlugsQuery,
  useTagShowQuery,
} from "../../generated/graphql";
import { PageLayout } from "../../components/layouts/PageLayout";
import { Loading } from "../../components/core/Loading";
import { Meta } from "../../components/core/Meta";
import { buildGetStaticProps, client, withUrql } from "../../lib/urql";
import {
  THUMBNAIL_ARTWORK_FRAGMENT,
  THUMBNAIL_ARTWORK_PRICE_FRAGMENT,
  ThumbnailArtwork,
} from "../../components/pages/ThumbnailArtwork";
import { DefinitionList } from "../../components/core/DefinitionList";

const TAG_SHOW_QUERY = gql`
  query TagShowQuery($id: ID!) {
    tag(id: $id) {
      id
      slug
      state
      visibility
      description(format: HTML)
      title
      display_prices
      entries {
        artwork {
          ...ThumbnailArtwork_artwork
        }
        price {
          ...ThumbnailArtwork_price
        }
      }
    }
  }
  ${THUMBNAIL_ARTWORK_FRAGMENT}
  ${THUMBNAIL_ARTWORK_PRICE_FRAGMENT}
`;

export const TagShowPage = () => {
  const {
    query: { slug },
  } = useRouter();

  const [{ fetching, error, data }] = useTagShowQuery({
    variables: { id: `${slug}` },
  });

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const { tag } = data;
  const { entries } = tag;

  return (
    <>
      <Meta
        title={tag.title}
        description={`Works by Damon Zucconi in ${tag.title}.`}
        noIndex={
          !isPublic(tag.state) || tag.visibility !== VisibilityEnum.Public
        }
        items={entries.map(({ artwork }) => `/artworks/${artwork.slug}`)}
      />

      <Stack className="sections">
        <Joined direction="vertical" className="fit">
          <DefinitionList
            definitions={[{ term: "Title", definition: tag.title }]}
          />
        </Joined>

        {tag.description && (
          <Prose
            className="description"
            dangerouslySetInnerHTML={{ __html: tag.description }}
          />
        )}

        <ArchiveGrid>
          {entries.map(({ artwork, price }) => {
            return (
              <ThumbnailArtwork
                key={artwork.id}
                artwork={artwork}
                price={tag.display_prices ? price : null}
              />
            );
          })}
        </ArchiveGrid>
      </Stack>
    </>
  );
};

TagShowPage.getLayout = PageLayout;

export default withUrql(TagShowPage);

export const getStaticProps = buildGetStaticProps((ctx) => [
  TAG_SHOW_QUERY,
  { id: ctx.params?.slug },
]);

const TAG_SLUGS_QUERY = gql`
  query TagSlugsQuery {
    tags {
      slug
    }
  }
`;

export const getStaticPaths = async () => {
  const { data } = await client
    .query<TagSlugsQuery>(TAG_SLUGS_QUERY, {})
    .toPromise();

  const paths = (data?.tags ?? []).flatMap(({ slug }) => {
    if (typeof slug !== "string" || slug.length === 0) {
      return [];
    }

    return [{ params: { slug } }];
  });

  return { paths, fallback: "blocking" };
};
