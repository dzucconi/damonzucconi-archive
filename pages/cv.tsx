import Link from "next/link";
import { CV_CATEGORIES } from "../lib/bio";
import { gql } from "urql";
import { Cell, Joined, Stack } from "@auspices/iris";
import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { NavigationLayout } from "../components/layouts/NavigationLayout";
import { useCvPageQuery } from "../generated/graphql";
import { withUrql, buildGetStaticProps } from "../lib/urql";

const CV_PAGE_QUERY = gql`
  query CvPageQuery {
    cv {
      categories {
        name
        years {
          year
          entries {
            title
            city
            country
            notes
            region
            url
            venue
            to_html
          }
        }
      }
    }
  }
`;

export const CvPage = () => {
  const [{ fetching, data, error }] = useCvPageQuery();

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  return (
    <>
      <Meta
        title="CV"
        description="Damon Zucconi’s education, solo and group exhibitions, screenings, bibliography and publications."
      />

      <Stack className="section">
        {data.cv.categories.map((category) => (
          <Joined
            size="small"
            direction="responsive"
            key={category.name}
            className="fit"
          >
            <Cell className="cv-label">
              {category.name === CV_CATEGORIES.soloExhibitions ? (
                <Link href="/exhibitions/solo">{category.name}</Link>
              ) : category.name === CV_CATEGORIES.groupExhibitions ? (
                <Link href="/exhibitions/group">{category.name}</Link>
              ) : (
                category.name
              )}
            </Cell>

            <Joined direction="vertical">
              {category.years.map((year, i) => {
                return (
                  <Joined key={i} direction="responsive">
                    <Cell className="cv-label">{year.year}</Cell>

                    <Cell className="cv-entry">
                      {year.entries.map((entry, j) => {
                        return (
                          <div
                            key={`${i}-${j}`}
                            dangerouslySetInnerHTML={{
                              __html: entry.to_html,
                            }}
                          />
                        );
                      })}
                    </Cell>
                  </Joined>
                );
              })}
            </Joined>
          </Joined>
        ))}
      </Stack>
    </>
  );
};

CvPage.getLayout = NavigationLayout;

export default withUrql(CvPage);

export const getStaticProps = buildGetStaticProps(() => [CV_PAGE_QUERY]);
