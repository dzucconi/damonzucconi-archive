import { Banner, PlainButton } from "@auspices/iris";
import { FC, useEffect, useState } from "react";
import { randomTriplet } from "../../lib/exercises";

export const ExercisesBanner: FC = () => {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    setText(randomTriplet());
  }, []);

  return (
    <Banner
      dismissible={false}
      style={{ background: "var(--external)", color: "var(--iris-background)" }}
    >
      {text}{" "}
      <PlainButton
        data-iris-size="small"
        style={{ textDecoration: "underline", fontSize: "var(--iris-size)" }}
        onClick={() => {
          setText(randomTriplet());
        }}
      >
        OK?
      </PlainButton>
    </Banner>
  );
};
