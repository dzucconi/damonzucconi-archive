import { Button } from "@auspices/iris";
import { useRouter } from "next/router";
import { type ComponentProps, FC } from "react";
import { useHistory } from "../../lib/useHistory";

type BackProps = ComponentProps<typeof Button> & {
  href?: string;
};

export const Back: FC<BackProps> = ({ href = "/", ...rest }) => {
  const router = useRouter();

  const { history } = useHistory();

  const handleClick = () => {
    if (history.length === 1) {
      router.push(href);
      return;
    }

    router.back();
  };

  return (
    <Button size="small" onClick={handleClick} aria-label="Back" {...rest}>
      ←
    </Button>
  );
};
