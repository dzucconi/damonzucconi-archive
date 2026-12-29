import { PagePreviews } from "../lib/previewSrc";
import { AppProps } from "next/app";
import "@auspices/iris/styles.css";
import "./archive.css";
import type { ReactElement, ReactNode } from "react";
import { Loader } from "../components/core/Loader";
import { NextPage } from "next";
import Head from "next/head";
import { UrqlProvider } from "../lib/urql";
import { Analytics } from "../components/pages/Analytics";
import { HistoryProvider } from "../lib/useHistory";
import { SSRData } from "urql";
import { ThemeProvider } from "next-themes";

type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type AppPageProps = AppProps["pageProps"] & {
  urqlState?: SSRData;
  previews?: Record<string, string>;
};

const AppShell = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, viewport-fit=cover"
        />
      </Head>

      <HistoryProvider>
        <Loader />

        {children}
      </HistoryProvider>

      <Analytics />
    </>
  );
};

type AppPropsWithLayout = Omit<AppProps, "Component" | "pageProps"> & {
  Component: NextPageWithLayout;
  pageProps: AppPageProps;
};

const Provided = ({ Component, pageProps }: AppPropsWithLayout) => {
  const getLayout = Component.getLayout ?? ((page) => page);
  const { urqlState, previews = {}, ...componentPageProps } = pageProps;

  return (
    <ThemeProvider
      attribute="data-iris-theme"
      defaultTheme="system"
      enableSystem
    >
      <UrqlProvider urqlState={urqlState}>
        <PagePreviews.Provider value={previews}>
          <AppShell>
            {getLayout(<Component {...componentPageProps} />)}
          </AppShell>
        </PagePreviews.Provider>
      </UrqlProvider>
    </ThemeProvider>
  );
};

export default Provided;
