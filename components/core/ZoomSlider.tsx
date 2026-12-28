import { PlainButton, Icon } from "@auspices/iris";

import * as React from "react";

interface ZoomSliderProps {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onZoomInClicked?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onZoomOutClicked?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const ZoomSlider: React.FC<ZoomSliderProps> = ({
  min,
  max,
  step,
  onChange,
  value,
  onZoomInClicked,
  onZoomOutClicked,
}) => (
  <>
    <PlainButton aria-label="Zoom out" onClick={onZoomOutClicked}>
      <Icon name="minus" />
    </PlainButton>
    <input
      aria-label="Zoom"
      type="range"
      min={min}
      max={max}
      step={step}
      onChange={onChange}
      value={value}
    />
    <PlainButton aria-label="Zoom in" onClick={onZoomInClicked}>
      <Icon name="plus" />
    </PlainButton>
  </>
);
