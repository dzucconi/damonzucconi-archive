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
        style={{ textDecoration: "underline", fontSize: ".875rem" }}
        onClick={() => {
          setText(randomTriplet());
        }}
      >
        OK?
      </PlainButton>
    </Banner>
  );
};
