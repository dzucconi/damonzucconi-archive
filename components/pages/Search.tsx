import { gql } from "urql";
import { ButtonLink, ClearableInput, Joined } from "@auspices/iris";
import { useEffect, useRef, useState } from "react";
import { useSearchQuery } from "../../generated/graphql";
import Link from "next/link";
import { useKeyboardListNavigation } from "use-keyboard-list-navigation";
import { useRouter } from "next/router";

gql`
  query SearchQuery {
    artworks(state: [SELECTED, PUBLISHED]) {
      id
      slug
      title
    }
  }
`;

export function Search() {
  const ref = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!ref.current) return;

      if (document.activeElement === ref.current) return;

      if (event.key === "/") {
        event.preventDefault();
        ref.current.focus();
      }
    };

    document.addEventListener("keypress", handleKeyDown);

    return () => {
      document.removeEventListener("keypress", handleKeyDown);
    };
  }, []);

  const [query, setQuery] = useState("");

  const [{ fetching, error, data }] = useSearchQuery();

  const filtered =
    !fetching && data && query !== ""
      ? data.artworks
          .filter((artwork) => {
            return artwork.title.toLowerCase().includes(query.toLowerCase());
          })
          .slice(0, 5)
      : [];

  const router = useRouter();

  const { index } = useKeyboardListNavigation({
    list: filtered,
    onEnter: ({ element }) => {
      if (!element) return;
      router.push(`/artworks/${element.slug}`);
    },
  });

  if (error) {
    throw error;
  }

  return (
    <div className="search">
      <ClearableInput
        ref={ref}
        aria-label="Search"
        placeholder="Search"
        value={query}
        onValueChange={setQuery}
      />
      {filtered.length > 0 && (
        <Joined size="small" direction="vertical" className="search-results">
          {filtered.map((artwork, i) => (
            <Link
              key={artwork.id}
              href={"/artworks/" + artwork.slug}
              passHref
              legacyBehavior
            >
              <ButtonLink aria-current={index === i || undefined}>
                {artwork.title}
              </ButtonLink>
            </Link>
          ))}
        </Joined>
      )}
    </div>
  );
}
