import { Preview } from "../components/pages/Preview";
import { ArchiveGrid } from "../components/core/Page";
import { gql } from "urql";
import { useMemo } from "react";
import { useRouter } from "next/router";
import type { ParsedUrlQuery } from "querystring";
import {
  ExhibitionKind,
  State,
  useExhibitionsIndexQuery,
} from "../generated/graphql";
import { FileLink } from "@auspices/iris";
import Link from "next/link";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { buildGetStaticProps, withUrql } from "../lib/urql";

const DEFAULT_STATE = [State.Selected, State.Published];
const DEFAULT_KIND = ExhibitionKind.Solo;

const STATE_VALUES = new Set<string>(Object.values(State));
const KIND_VALUES = new Set<string>(Object.values(ExhibitionKind));

const splitQueryValues = (value: string | string[] | undefined) => {
  if (value === undefined) return [];

  return (Array.isArray(value) ? value : [value]).flatMap((part) =>
    part
      .split(",")
      .map((item) => item.trim().toUpperCase())
      .filter(Boolean),
  );
};

const parseExhibitionFilters = (query: ParsedUrlQuery) => {
  const states = splitQueryValues(query.state).filter((value): value is State =>
    STATE_VALUES.has(value),
  );
  const [kind] = splitQueryValues(query.kind);
  const parsedKind = KIND_VALUES.has(kind)
    ? (kind as ExhibitionKind)
    : undefined;
  const hasFilterParams = query.state !== undefined || query.kind !== undefined;

  if (!hasFilterParams) {
    return { state: DEFAULT_STATE, kind: DEFAULT_KIND };
  }

  return {
    state: states.length > 0 ? states : DEFAULT_STATE,
    kind: parsedKind,
  };
};

const EXHIBITIONS_INDEX_QUERY = gql`
  query ExhibitionsIndexQuery($state: [State], $kind: ExhibitionKind) {
    exhibitions(state: $state, kind: $kind) {
      id
      slug
      title
      city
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
  }
`;

const ExhibitionsIndexPage = () => {
  const router = useRouter();
  const variables = useMemo(
    () =>
      router.isReady
        ? parseExhibitionFilters(router.query)
        : { state: DEFAULT_STATE, kind: DEFAULT_KIND },
    [router.isReady, router.query],
  );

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

  return (
    <>
      <Meta title="Exhibitions" />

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
  { state: DEFAULT_STATE, kind: DEFAULT_KIND },
]);
