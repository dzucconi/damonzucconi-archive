import { Icon } from "@auspices/iris";
import { DetailsHTMLAttributes, FC, ReactNode } from "react";

type DisclosureProps = Omit<
  DetailsHTMLAttributes<HTMLDetailsElement>,
  "color" | "title"
> & {
  label: ReactNode;
};

export const Disclosure: FC<DisclosureProps> = ({
  children,
  label,
  ...rest
}) => {
  return (
    <details className="disclosure" {...rest}>
      <summary>
        <Icon name="right" />
        {label}
      </summary>
      {children}
    </details>
  );
};
