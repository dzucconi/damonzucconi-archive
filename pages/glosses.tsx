import { Stack } from "@auspices/iris";
import { gql } from "urql";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { buildGetStaticProps, withUrql } from "../lib/urql";
import { useGlossesQuery } from "../generated/graphql";

const GLOSSES_QUERY = gql`
  query GlossesQuery {
    artworks(state: [SELECTED, PUBLISHED]) {
      id
      gloss
      slug
    }
  }
`;

const GlossesPage = () => {
  const [{ fetching, data, error }] = useGlossesQuery();

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const artworks = data.artworks.filter((artwork) => artwork.gloss);

  return (
    <>
      <Meta
        title="Glosses"
        description="Texts accompanying works by Damon Zucconi."
        items={artworks.map(({ slug }) => `/artworks/${slug}`)}
      />

      <Stack className="section">
        {artworks.map((artwork) => (
          <a
            className="external"
            key={artwork.slug}
            href={`/artworks/${artwork.slug}`}
            target="_blank"
            style={{ textWrap: "balance" }}
          >
            {artwork.gloss}
          </a>
        ))}
      </Stack>
    </>
  );
};

GlossesPage.getLayout = NavigationLayout;

export default withUrql(GlossesPage);

export const getStaticProps = buildGetStaticProps(() => [GLOSSES_QUERY]);
