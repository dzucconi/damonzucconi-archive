import { useState } from "react";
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
  const [open, setOpen] = useState(false);
  if (resources.length === 0) {
    return null;
  }

  const unit = term === "Exhibited in" ? "exhibition" : "link";
  const count = `${resources.length} ${unit}${resources.length === 1 ? "" : "s"}`;

  const links = resources.map((resource) => {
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
    return resource.url.startsWith("/") ? (
      <Link key={resource.id} href={resource.url}>
        {label}
      </Link>
    ) : (
      <a
        key={resource.id}
        href={resource.url}
        target="_blank"
        rel={resource.noFollow ? "noreferrer nofollow" : "noreferrer"}
      >
        {label}
      </a>
    );
  });

  return (
    <DefinitionList
      className="nested"
      definitions={[
        {
          term,
          definition: (
            <Menu open={open} onOpenChange={setOpen}>
              {/* The portal only mounts while open. Keep the same links in the initial HTML. */}
              {!open && <div hidden>{links}</div>}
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
                {links.map((link) => (
                  <MenuItem asChild key={link.key}>
                    {link}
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
