import { Stack } from "@auspices/iris";
import { ReactElement } from "react";
import { Page } from "../core/Page";
import { Navigation } from "../pages/Navigation";

export const NavigationLayout = (page: ReactElement) => (
  <Page>
    <Stack className="section">
      <Navigation />

      {page}
    </Stack>
  </Page>
);
