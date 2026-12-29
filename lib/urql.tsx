import { GetStaticPropsContext, NextPage } from "next";
import { ReactNode, useMemo } from "react";
import {
  cacheExchange,
  createClient,
  fetchExchange,
  gql,
  Provider,
  SSRData,
  ssrExchange,
} from "urql";

export const GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT ||
  "https://api.damonzucconi.com/graph";

type UrqlState = SSRData;

export const client = createClient({
  url: GRAPHQL_ENDPOINT,
  exchanges: [cacheExchange, fetchExchange],
});

const createHydratedClient = (urqlState?: UrqlState) => {
  const ssr = ssrExchange({
    isClient: typeof window !== "undefined",
    initialState: urqlState,
  });

  const hydratedClient = createClient({
    url: GRAPHQL_ENDPOINT,
    exchanges: [cacheExchange, ssr, fetchExchange],
  });

  return { hydratedClient, ssr };
};

export const UrqlProvider = ({
  children,
  urqlState,
}: {
  children: ReactNode;
  urqlState?: UrqlState;
}) => {
  const { hydratedClient } = useMemo(
    () => createHydratedClient(urqlState),
    [urqlState],
  );

  return <Provider value={hydratedClient}>{children}</Provider>;
};

export const withUrql = <C extends NextPage<any, any>>(AppOrPage: C) => {
  return AppOrPage;
};

export const buildGetStaticProps = (
  getOptions: (ctx: GetStaticPropsContext) => Parameters<typeof client.query>,
) => {
  return async (ctx: GetStaticPropsContext) => {
    return { ...(await getPageProps(...getOptions(ctx))), revalidate: 60 };
  };
};

export async function getPageProps(
  ...options: Parameters<typeof client.query>
) {
  const ssrCache = ssrExchange({ isClient: false });

  const client = createClient({
    url: GRAPHQL_ENDPOINT,
    exchanges: [cacheExchange, ssrCache, fetchExchange],
  });

  const result = await client.query(...options).toPromise();

  if (result.error) {
    const isNotFound = result.error.graphQLErrors.some(
      (error) => error.extensions?.code === "NOT_FOUND",
    );

    if (isNotFound) {
      return { notFound: true as const };
    }

    throw result.error;
  }

  if (!result.data) {
    return { notFound: true as const };
  }

  const previews =
    typeof window === "undefined"
      ? await (await import("./pagePreviews")).pagePreviews(result.data)
      : {};
  return { props: { urqlState: ssrCache.extractData(), previews } };
}
