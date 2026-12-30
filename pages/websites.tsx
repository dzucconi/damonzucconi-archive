import { Stack } from "@auspices/iris";
import { gql } from "urql";
import { useWebsitesQuery } from "../generated/graphql";
import { prettifyUrl } from "../lib/prettifyUrl";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { buildGetStaticProps, withUrql } from "../lib/urql";
import { BackToTop } from "../components/core/BackToTop";

const WEBSITES_QUERY = gql`
  query WebsitesQuery {
    artworks(state: [SELECTED, PUBLISHED]) {
      id
      links {
        kind
        url
      }
    }
  }
`;

const WebsitesPage = () => {
  const [{ fetching, data, error }] = useWebsitesQuery();

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const links = data.artworks
    .flatMap((artwork) => artwork.links)
    .filter((link) => link.kind === "CANONICAL");

  return (
    <>
      <Meta
        title="Websites"
        description="Links to websites by Damon Zucconi."
        items={links.map(({ url }) => url)}
      />

      <Stack className="section">
        {links.map((link) => (
          <a
            className="external"
            key={link.url}
            href={link.url}
            target="_blank"
            style={{ wordBreak: "break-all" }}
          >
            {prettifyUrl(link.url)}
          </a>
        ))}
      </Stack>

      <BackToTop />
    </>
  );
};

WebsitesPage.getLayout = NavigationLayout;

export default withUrql(WebsitesPage);

export const getStaticProps = buildGetStaticProps(() => [WEBSITES_QUERY]);
