import { Preview } from "../components/pages/Preview";
import { ArchiveGrid } from "../components/core/Page";
import { gql } from "urql";
import {
  ExhibitionKind,
  type ExhibitionsIndexQueryVariables,
  State,
  useExhibitionsIndexQuery,
} from "../generated/graphql";
import { FileLink } from "@auspices/iris";
import Link from "next/link";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { buildGetStaticProps, withUrql } from "../lib/urql";

export const DEFAULT_FILTERS = {
  state: [State.Selected, State.Published],
  kind: ExhibitionKind.Solo,
};

export const EXHIBITIONS_INDEX_QUERY = gql`
  query ExhibitionsIndexQuery($state: [State], $kind: ExhibitionKind) {
    exhibitions(state: $state, kind: $kind) {
      id
      slug
      title
      city
      year
      images(limit: 1, state: PUBLISHED) {
        placeholder
        id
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
  }
`;

const ExhibitionsIndexPage = ({
  variables = DEFAULT_FILTERS,
  filtered = false,
}: {
  variables?: ExhibitionsIndexQueryVariables;
  filtered?: boolean;
}) => {
  const [{ fetching, error, data }] = useExhibitionsIndexQuery({
    variables,
  });

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const { exhibitions } = data;
  const group = variables.kind === ExhibitionKind.Group;

  return (
    <>
      <Meta
        title={group ? "Group Exhibitions" : "Solo Exhibitions"}
        description={
          group
            ? "Group exhibitions featuring work by Damon Zucconi."
            : "Exhibitions of work by Damon Zucconi."
        }
        canonicalUrl={group ? "/exhibitions/group" : "/exhibitions/solo"}
        noIndex={filtered}
        noFollow={false}
        items={exhibitions.map(({ slug }) => `/exhibitions/${slug}`)}
      />

      <ArchiveGrid>
        {exhibitions.map((exhibition) => {
          const [image] = exhibition.images;

          return (
            <Link
              key={exhibition.id}
              href={`/exhibitions/${exhibition.slug}`}
              passHref
              legacyBehavior
            >
              <FileLink
                aria-label={`${exhibition.title}, ${exhibition.city}; (${exhibition.year})`}
                label={[exhibition.title, exhibition.city].join(", ")}
                meta={exhibition.year}
              >
                <Preview image={image} alt={exhibition.title ?? ""} />
              </FileLink>
            </Link>
          );
        })}
      </ArchiveGrid>
    </>
  );
};

ExhibitionsIndexPage.getLayout = NavigationLayout;

export default withUrql(ExhibitionsIndexPage);

export const getStaticProps = buildGetStaticProps(() => [
  EXHIBITIONS_INDEX_QUERY,
  DEFAULT_FILTERS,
]);
