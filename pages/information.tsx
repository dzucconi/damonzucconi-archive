import { Button, Cell, Input, Joined, Select, Stack } from "@auspices/iris";
import { DefinitionList } from "../components/core/DefinitionList";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { Meta } from "../components/core/Meta";
import { useTheme } from "next-themes";

const THEME_OPTIONS = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
];

const InformationPage = () => {
  const { theme, setTheme } = useTheme();

  return (
    <>
      <Meta title="Information" />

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
                {
                  term: "X",
                  definition: "@dzucconi",
                  href: "https://twitter.com/dzucconi",
                  target: "_blank",
                },
                {
                  term: "Instagram",
                  definition: "@damonzucconi",
                  href: "https://instagram.com/damonzucconi",
                  target: "_blank",
                },
                {
                  term: "Are.na",
                  definition: "are.na/damon-zucconi",
                  href: "https://www.are.na/damon-zucconi",
                  target: "_blank",
                },
                {
                  term: "Github",
                  definition: "@dzucconi",
                  href: "https://github.com/dzucconi",
                  target: "_blank",
                },
                {
                  term: "Spotify",
                  definition: "spotify:4QC1cXBGcYNXkMchdzPzrx",
                  href: "https://open.spotify.com/artist/4QC1cXBGcYNXkMchdzPzrx?si=d2vbeZo7ScmaUXF072YttQ",
                  target: "_blank",
                },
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
                    <Select
                      aria-label="Theme"
                      size="small"
                      options={THEME_OPTIONS}
                      value={theme ?? "system"}
                      onValueChange={setTheme}
                    />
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
