import {
  Button,
  Cell,
  Input,
  Joined,
  ThemeSwitch,
  Stack,
} from "@auspices/iris";
import { DefinitionList } from "../components/core/DefinitionList";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { artist } from "../lib/seo";
import { PROFILES } from "../lib/site";
import { Meta } from "../components/core/Meta";
import { useTheme } from "next-themes";

import { useEffect, useState } from "react";

const InformationPage = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const preference =
    mounted && (theme === "light" || theme === "dark") ? theme : "system";

  return (
    <>
      <Meta
        title="Information"
        description="Contact, representation, profiles and CV for artist Damon Zucconi."
        entity={{ "@type": "ProfilePage", mainEntity: { "@id": artist["@id"] } }}
      />

      <Stack className="section">
        <DefinitionList
          definitions={[
            {
              term: "Contact",
              definition: [
                { term: "Location", definition: "New York" },
                {
                  term: "Email",
                  definition: "mail@damonzucconi.com",
                  href: "mailto:mail@damonzucconi.com",
                },
                ...PROFILES.map((profile) => ({ ...profile, target: "_blank" })),
              ],
            },
          ]}
        />

        <DefinitionList
          definitions={[
            {
              term: "Representation",
              definition: [
                {
                  term: "Milan, IT",
                  definition: "Veda",
                  href: "https://www.spazioveda.it/",
                  target: "_blank",
                },
              ],
            },
          ]}
        />

        <DefinitionList
          definitions={[
            { term: "View", definition: "CV", href: "/cv" },
            {
              term: "View",
              definition: "Studio",
              href: "https://atlas.damonzucconi.com/studio",
              target: "_blank",
            },
            {
              term: "View",
              definition: "reticular.info",
              href: "https://www.reticular.info/",
              target: "_blank",
            },
            {
              term: "View",
              definition: "Atlas",
              href: "https://atlas.damonzucconi.com/",
              target: "_blank",
            },
            {
              term: "View",
              definition: "Strata",
              href: "https://strata.damonzucconi.com/",
              target: "_blank",
            },
            {
              term: "View",
              definition: "Links",
              href: "https://links.damonzucconi.com/",
              target: "_blank",
            },
          ]}
        />

        <form
          action="//damonzucconi.us10.list-manage.com/subscribe/post?u=70514bcb9018b1c17643e3cad&amp;id=e19d56df5e"
          method="post"
          target="_blank"
          noValidate
        >
          <Joined direction="vertical" className="fit">
            <Cell>POPULAR SUBSCRIPTION TO THE MEMORY OF DOT COM</Cell>

            <Joined direction="horizontal">
              <Input
                placeholder="Your email?"
                style={{ flex: 1 }}
                aria-label="Your email"
                name="EMAIL"
                type="email"
                required
              />

              <div style={{ position: "absolute", left: -5000 }}>
                <input
                  type="text"
                  name="b_70514bcb9018b1c17643e3cad_e19d56df5e"
                  tabIndex={-1}
                  defaultValue=""
                />
              </div>

              <Button type="submit" name="subscribe">
                Subscribe
              </Button>
            </Joined>
          </Joined>
        </form>

        <DefinitionList
          definitions={[
            {
              term: "Colophon",
              definition: [
                {
                  term: "Source",
                  definition: "github.com/dzucconi/damonzucconi-archive",
                  href: "https://github.com/dzucconi/damonzucconi-archive",
                  target: "_blank",
                },
                {
                  term: "API",
                  definition: "api.damonzucconi.com/graph",
                  href: "https://api.damonzucconi.com/graph",
                  target: "_blank",
                },
              ],
            },
          ]}
        />

        <DefinitionList
          definitions={[
            {
              term: "Preferences",
              definition: [
                {
                  term: "Theme",
                  definition: (
                    <ThemeSwitch value={preference} onValueChange={setTheme} />
                  ),
                },
              ],
            },
          ]}
        />
      </Stack>
    </>
  );
};

InformationPage.getLayout = NavigationLayout;

export default InformationPage;
