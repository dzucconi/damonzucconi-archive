import type { GetServerSidePropsContext } from "next";
import type { ParsedUrlQuery } from "querystring";
import { ExhibitionKind, State } from "../generated/graphql";
import { getPageProps } from "../lib/urql";
import { DEFAULT_FILTERS, EXHIBITIONS_INDEX_QUERY } from "./exhibitions";

export { default } from "./exhibitions";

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

  return {
    state: states.length > 0 ? states : DEFAULT_FILTERS.state,
    ...(parsedKind && { kind: parsedKind }),
  };
};

// Include only the requested covers in the initial HTML, even for filtered views.
export async function getServerSideProps({
  query,
  res,
}: GetServerSidePropsContext) {
  if (query.state === undefined && query.kind === undefined) {
    return { notFound: true };
  }

  const variables = parseExhibitionFilters(query);
  const result = await getPageProps(EXHIBITIONS_INDEX_QUERY, variables);
  if (result.notFound) return result;
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=60",
  );
  return { props: { ...result.props, variables, filtered: true } };
}
