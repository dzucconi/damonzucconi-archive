import { FC, useEffect, useRef, useState } from "react";
import { wait } from "../../lib/wait";

type UrlBarProps = {
  children: string;
  href: string;
  target?: string;
};

export const UrlBar: FC<UrlBarProps> = ({ children, href, target }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  const [offset, setOffset] = useState(0);
  const [activeOffset, setActiveOffset] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (!ref.current) return;
      setOffset(ref.current.scrollWidth - ref.current.offsetWidth);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    setActiveOffset(offset);
  }, [offset]);

  return (
    <a className="url-bar" href={href} target={target}>
      <div
        ref={ref}
        style={{
          transform: `translateX(-${activeOffset}px)`,
          transition: `transform ${offset * 33}ms linear`,
        }}
        onTransitionEnd={async () => {
          await wait(2000);
          setActiveOffset((prevOffset) => (prevOffset === 0 ? offset : 0));
        }}
      >
        {children}
      </div>
    </a>
  );
};
