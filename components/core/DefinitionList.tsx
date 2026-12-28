import { ButtonLink, Cell, Joined } from "@auspices/iris";
import Link from "next/link";
import {
  isValidElement,
  type ReactNode,
  type AnchorHTMLAttributes,
} from "react";

type Definition = {
  term: string;
  definition?: ReactNode | Definition[];
} & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel">;

type DefinitionListProps = {
  definitions: Definition[];
  className?: string;
};

function value({ definition, href, ...props }: Definition) {
  if (Array.isArray(definition))
    return <DefinitionList className="nested" definitions={definition} />;
  if (isValidElement(definition)) return definition;
  if (href?.startsWith("/"))
    return (
      <Link href={href} passHref legacyBehavior>
        <ButtonLink className="definition-link">{definition}</ButtonLink>
      </Link>
    );
  if (href)
    return (
      <ButtonLink
        className="definition-link"
        href={href}
        target={props.target}
        rel={props.rel}
      >
        {definition}
      </ButtonLink>
    );
  return <Cell>{definition}</Cell>;
}

export function DefinitionList({
  definitions,
  className,
}: DefinitionListProps) {
  return (
    <Joined
      direction="vertical"
      role="list"
      size="small"
      className={["definitions", className].filter(Boolean).join(" ")}
    >
      {definitions.map((row, i) =>
        row.definition ? (
          <Joined role="listitem" key={i}>
            <Cell role="term">{row.term}</Cell>
            <div role="definition" className="definition-value">
              {value(row)}
            </div>
          </Joined>
        ) : null,
      )}
    </Joined>
  );
}
