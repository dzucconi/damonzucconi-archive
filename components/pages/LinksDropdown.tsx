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
  term: "Resources" | "Links";
  resources: Resource[];
}) {
  if (resources.length === 0) {
    return null;
  }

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
                  aria-label={term + " (" + resources.length + ")"}
                  style={{ width: "100%" }}
                >
                  {resources.length}
                  {term === "Resources" &&
                    (resources.length === 1 ? " link" : " links")}
                  <Icon name="down" />
                </Button>
              </MenuTrigger>
              <MenuContent className="links-menu" align="start">
                {resources.map((resource) => (
                  <MenuItem asChild key={resource.id}>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel={
                        resource.noFollow ? "noreferrer nofollow" : "noreferrer"
                      }
                    >
                      {resource.title} {resource.size && <>({resource.size})</>}
                      {resource.description && (
                        <div className="section-label">
                          {resource.description}
                        </div>
                      )}
                    </a>
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>
          ),
        },
      ]}
    />
  );
}
