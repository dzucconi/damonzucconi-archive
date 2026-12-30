import { gql } from "urql";
import Link from "next/link";
import {
  ClearableInput,
  Joined,
  Table,
  TableButton,
  TableLink,
} from "@auspices/iris";
import { useState } from "react";
import {
  ArtworksTableQuery,
  useArtworksTableQuery,
} from "../generated/graphql";
import { Back } from "../components/core/Back";
import { Loading } from "../components/core/Loading";
import { Meta } from "../components/core/Meta";
import { buildGetStaticProps, withUrql } from "../lib/urql";

const ARTWORKS_TABLE_QUERY = gql`
  query ArtworksTableQuery {
    artworks(state: [SELECTED, PUBLISHED]) {
      id
      slug
      title
      material
      year
      duration
      dimensions {
        inches {
          to_s
        }
        centimeters {
          to_s
        }
      }
    }
  }
`;

type Artwork = ArtworksTableQuery["artworks"][number];
type SortKey = "title" | "material" | "year" | "dimensions" | "duration";
type SortDirection = "ascending" | "descending";

const columns: Array<{
  key: SortKey;
  label: string;
  align?: "left" | "center";
}> = [
  { key: "title", label: "title" },
  { key: "material", label: "material" },
  { key: "year", label: "year", align: "center" },
  { key: "dimensions", label: "dimensions" },
  { key: "duration", label: "duration" },
];

const dimensionsToString = (artwork: Artwork) => {
  if (!artwork.dimensions) return null;

  const inches = artwork.dimensions.inches.to_s;
  const centimeters = artwork.dimensions.centimeters.to_s;

  return [inches, centimeters].filter(Boolean).join(" / ") || null;
};

const sortValue = (artwork: Artwork, key: SortKey): string | number | null => {
  switch (key) {
    case "dimensions":
      return dimensionsToString(artwork);
    default:
      return artwork[key] ?? null;
  }
};

const compareArtworks = (
  left: Artwork,
  right: Artwork,
  key: SortKey,
  direction: SortDirection,
) => {
  const leftValue = sortValue(left, key);
  const rightValue = sortValue(right, key);

  if (
    (leftValue == null || leftValue === "") &&
    (rightValue == null || rightValue === "")
  ) {
    return 0;
  }
  if (leftValue == null || leftValue === "") return 1;
  if (rightValue == null || rightValue === "") return -1;

  const comparison =
    typeof leftValue === "number" && typeof rightValue === "number"
      ? leftValue - rightValue
      : String(leftValue).localeCompare(String(rightValue), undefined, {
          numeric: true,
          sensitivity: "base",
        });

  return direction === "ascending" ? comparison : -comparison;
};

const artworkMatchesFilter = (artwork: Artwork, filter: string) => {
  const query = filter.trim().toLocaleLowerCase();

  if (!query) return true;

  return columns.some((column) =>
    String(sortValue(artwork, column.key) ?? "")
      .toLocaleLowerCase()
      .includes(query),
  );
};

const ArtworksTablePage = () => {
  const [{ fetching, error, data }] = useArtworksTableQuery();
  const [sort, setSort] = useState<{
    key: SortKey;
    direction: SortDirection;
  } | null>(null);
  const [filter, setFilter] = useState("");

  if (error) {
    throw error;
  }

  if (fetching || !data) {
    return <Loading />;
  }

  const { artworks } = data;
  const filteredArtworks = artworks.filter((artwork) =>
    artworkMatchesFilter(artwork, filter),
  );
  const sortedArtworks = sort
    ? [...filteredArtworks].sort((left, right) =>
        compareArtworks(left, right, sort.key, sort.direction),
      )
    : filteredArtworks;

  const handleSort = (key: SortKey) => {
    setSort((current) => ({
      key,
      direction:
        current?.key === key && current.direction === "ascending"
          ? "descending"
          : "ascending",
    }));
  };

  return (
    <main className="sheet">
      <Meta
        title="Index of Artworks"
        description="A searchable index of works by Damon Zucconi, sortable by title, material, year, dimensions and duration."
        items={artworks.map(({ slug }) => `/artworks/${slug}`)}
      />

      <Joined>
        <Back size="large" />

        <ClearableInput
          value={filter}
          onValueChange={setFilter}
          placeholder="Filter artworks"
          aria-label="Filter artworks"
        />
      </Joined>

      <div className="table-scroll" tabIndex={0} aria-label="Artwork table">
        <Table size="small" className="artwork-table">
          <thead>
            <tr>
              {columns.map((column) => {
                const isActive = sort?.key === column.key;
                const nextDirection =
                  isActive && sort.direction === "ascending"
                    ? "descending"
                    : "ascending";

                return (
                  <th
                    style={{ textAlign: column.align }}
                    key={column.key}
                    aria-sort={isActive ? sort.direction : "none"}
                  >
                    <TableButton
                      type="button"
                      onClick={() => handleSort(column.key)}
                      aria-label={`Sort by ${column.label} ${nextDirection}`}
                    >
                      {column.label}
                      {isActive && (
                        <span aria-hidden="true">
                          {sort.direction === "ascending" ? " ↑" : " ↓"}
                        </span>
                      )}
                    </TableButton>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {sortedArtworks.map((artwork) => {
              return (
                <tr key={artwork.id}>
                  <td>
                    <Link
                      key={artwork.id}
                      href={`/artworks/${artwork.slug}`}
                      passHref
                      legacyBehavior
                    >
                      <TableLink
                        aria-label={`${artwork.title}; ${artwork.material} (${artwork.year})`}
                      >
                        {artwork.title}
                      </TableLink>
                    </Link>
                  </td>

                  <td>{artwork.material ?? "—"}</td>

                  <td style={{ textAlign: "center" }}>{artwork.year}</td>

                  <td>{dimensionsToString(artwork) ?? "—"}</td>

                  <td>{artwork.duration ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>
    </main>
  );
};

export default withUrql(ArtworksTablePage);

export const getStaticProps = buildGetStaticProps(() => [ARTWORKS_TABLE_QUERY]);
