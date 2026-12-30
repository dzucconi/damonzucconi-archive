import { ArchiveGrid } from "../components/core/Page";
import { State, useArtworksIndexQuery } from "../generated/graphql";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { ThumbnailArtwork } from "../components/pages/ThumbnailArtwork";
import { buildGetStaticProps, withUrql } from "../lib/urql";
import { ARTWORKS_INDEX_QUERY } from "./index";
import { BackToTop } from "../components/core/BackToTop";

const ArtworksArtworksPage = () => {
  const [{ fetching, error, data }] = useArtworksIndexQuery({
    variables: { state: [State.Selected, State.Published] },
  });

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const { artworks } = data;

  return (
    <>
      <Meta
        title="Artworks"
        description="Artworks by Damon Zucconi, with images, titles and years."
        items={artworks.map(({ slug }) => `/artworks/${slug}`)}
      />

      <ArchiveGrid>
        {artworks.map((artwork) => {
          return <ThumbnailArtwork key={artwork.id} artwork={artwork} />;
        })}
      </ArchiveGrid>

      <BackToTop />
    </>
  );
};

ArtworksArtworksPage.getLayout = NavigationLayout;

export default withUrql(ArtworksArtworksPage);

export const getStaticProps = buildGetStaticProps(() => [
  ARTWORKS_INDEX_QUERY,
  { state: [State.Selected, State.Published] },
]);
