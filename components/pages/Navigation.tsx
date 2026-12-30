import { ButtonLink, Joined } from "@auspices/iris";
import { useRouter } from "next/router";
import Link from "next/link";
import { Provider } from "urql";
import { client } from "../../lib/urql";
import { Search } from "./Search";

const ITEMS = [
  { label: "Not Everything", href: "/" },
  { label: "Mostly Everything", href: "/artworks" },
  { label: "Only Websites", href: "/websites" },
  { label: "Exhibitions", href: "/exhibitions" },
  { label: "Table", href: "/table" },
  { label: "Information", href: "/information" },
];

export function Navigation() {
  const router = useRouter();

  return (
    <Joined direction="vertical" className="navigation">
      <Joined direction="responsive" size="small">
        {ITEMS.map(({ label, href }) => (
          <Link key={href} href={href} passHref legacyBehavior>
            <ButtonLink
              aria-current={router.asPath === href ? "page" : undefined}
            >
              {label}
            </ButtonLink>
          </Link>
        ))}
      </Joined>
      {/* The search index is shared across pages, unlike each page's hydrated data. */}
      <Provider value={client}>
        <Search />
      </Provider>
    </Joined>
  );
}
