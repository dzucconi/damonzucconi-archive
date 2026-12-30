import Link from "next/link";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  Button,
  Icon,
} from "@auspices/iris";
import { DefinitionList } from "../core/DefinitionList";

type Resource = {
  id: string;
  title: string;
  url: string;
  description?: string | null;
  size?: string | null;
  noFollow?: boolean;
};

export function LinksDropdown({
  term,
  resources,
}: {
  term: "Resources" | "Links" | "Exhibited in";
  resources: Resource[];
}) {
  if (resources.length === 0) {
    return null;
  }

  const unit = term === "Exhibited in" ? "exhibition" : "link";
  const count = `${resources.length} ${unit}${resources.length === 1 ? "" : "s"}`;

  return (
    <DefinitionList
      className="nested"
      definitions={[
        {
          term,
          definition: (
            <Menu>
              <MenuTrigger asChild>
                <Button
                  aria-label={`${term} (${count})`}
                  style={{ width: "100%" }}
                >
                  {count}
                  <Icon name="down" />
                </Button>
              </MenuTrigger>
              <MenuContent className="links-menu" align="start">
                {resources.map((resource) => {
                  const label = (
                    <>
                      {resource.title} {resource.size && <>({resource.size})</>}
                      {resource.description && (
                        <div className="section-label" data-iris-size="xsmall">
                          {resource.description}
                        </div>
                      )}
                    </>
                  );

                  return (
                    <MenuItem asChild key={resource.id}>
                      {resource.url.startsWith("/") ? (
                        <Link href={resource.url}>{label}</Link>
                      ) : (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel={
                            resource.noFollow
                              ? "noreferrer nofollow"
                              : "noreferrer"
                          }
                        >
                          {label}
                        </a>
                      )}
                    </MenuItem>
                  );
                })}
              </MenuContent>
            </Menu>
          ),
        },
      ]}
    />
  );
}
