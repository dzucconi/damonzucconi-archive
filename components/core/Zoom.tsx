import {
  Dialog,
  DialogContent,
  DialogTitle,
  Icon,
  PlainButton,
  Spinner,
} from "@auspices/iris";
import {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import OpenSeadragon from "openseadragon";
import styles from "./Zoom.module.css";
import { ZoomSlider } from "./ZoomSlider";

const ZOOM_PER_CLICK = 1.4;
const CONTROL_FADE_TIMEOUT = 1200;

type ZoomProps = {
  onClose: () => void;
  src?: string;
  srcs?: string[];
  initialIndex?: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);
const wrap = (value: number, max: number) => {
  if (max <= 0) return 0;
  return ((value % max) + max) % max;
};

type ZoomControlsState = {
  controlsVisible: boolean;
  controlHovered: boolean;
  hoverCapable: boolean;
  index: number;
};

type ZoomControlsAction =
  | { type: "ACTIVATE_CONTROLS" }
  | { type: "CLAMP_INDEX"; maxIndex: number }
  | { type: "CONTROL_HOVER_ENTER" }
  | { type: "CONTROL_HOVER_LEAVE" }
  | { type: "DEACTIVATE_CONTROLS" }
  | { type: "HIDE_CONTROLS_IF_IDLE" }
  | { type: "NEXT"; totalSources: number }
  | { type: "PREVIOUS"; totalSources: number }
  | { type: "SET_HOVER_CAPABLE"; hoverCapable: boolean }
  | { type: "SET_INDEX"; index: number; maxIndex: number };

const zoomControlsReducer = (
  state: ZoomControlsState,
  action: ZoomControlsAction,
): ZoomControlsState => {
  switch (action.type) {
    case "ACTIVATE_CONTROLS":
      return state.controlsVisible
        ? state
        : { ...state, controlsVisible: true };
    case "CLAMP_INDEX": {
      const index = clamp(state.index, 0, action.maxIndex);
      return index === state.index ? state : { ...state, index };
    }
    case "CONTROL_HOVER_ENTER":
      if (state.controlHovered && state.controlsVisible) return state;
      return { ...state, controlHovered: true, controlsVisible: true };
    case "CONTROL_HOVER_LEAVE":
      return state.controlHovered ? { ...state, controlHovered: false } : state;
    case "DEACTIVATE_CONTROLS":
      if (!state.hoverCapable || state.controlHovered || !state.controlsVisible)
        return state;
      return { ...state, controlsVisible: false };
    case "HIDE_CONTROLS_IF_IDLE":
      if (!state.hoverCapable || state.controlHovered || !state.controlsVisible)
        return state;
      return { ...state, controlsVisible: false };
    case "NEXT":
      return { ...state, index: wrap(state.index + 1, action.totalSources) };
    case "PREVIOUS":
      return { ...state, index: wrap(state.index - 1, action.totalSources) };
    case "SET_HOVER_CAPABLE":
      return state.hoverCapable === action.hoverCapable
        ? state
        : { ...state, hoverCapable: action.hoverCapable };
    case "SET_INDEX": {
      const index = clamp(action.index, 0, action.maxIndex);
      return index === state.index ? state : { ...state, index };
    }
    default:
      return state;
  }
};

type UseZoomControlsArgs = {
  hasMultipleImages: boolean;
  initialIndex: number;
  maxIndex: number;
  totalSources: number;
};

const useZoomControls = ({
  hasMultipleImages,
  initialIndex,
  maxIndex,
  totalSources,
}: UseZoomControlsArgs) => {
  const [state, dispatch] = useReducer(zoomControlsReducer, {
    controlsVisible: true,
    controlHovered: false,
    hoverCapable: true,
    index: clamp(initialIndex, 0, maxIndex),
  });
  const hideControlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const clearHideControlsTimeout = useCallback(() => {
    if (!hideControlsTimeoutRef.current) return;
    clearTimeout(hideControlsTimeoutRef.current);
    hideControlsTimeoutRef.current = null;
  }, []);

  const activateControls = useCallback(() => {
    dispatch({ type: "ACTIVATE_CONTROLS" });
    clearHideControlsTimeout();

    if (!state.hoverCapable) return;

    hideControlsTimeoutRef.current = setTimeout(() => {
      dispatch({ type: "HIDE_CONTROLS_IF_IDLE" });
    }, CONTROL_FADE_TIMEOUT);
  }, [clearHideControlsTimeout, state.hoverCapable]);

  const deactivateControls = useCallback(() => {
    clearHideControlsTimeout();
    dispatch({ type: "DEACTIVATE_CONTROLS" });
  }, [clearHideControlsTimeout]);

  const handleControlMouseEnter = useCallback(() => {
    clearHideControlsTimeout();
    dispatch({ type: "CONTROL_HOVER_ENTER" });
  }, [clearHideControlsTimeout]);

  const handleControlMouseLeave = useCallback(() => {
    dispatch({ type: "CONTROL_HOVER_LEAVE" });
    activateControls();
  }, [activateControls]);

  const showPrevious = useCallback(() => {
    dispatch({ type: "PREVIOUS", totalSources });
  }, [totalSources]);

  const showNext = useCallback(() => {
    dispatch({ type: "NEXT", totalSources });
  }, [totalSources]);

  useEffect(() => {
    dispatch({ type: "SET_INDEX", index: initialIndex, maxIndex });
  }, [initialIndex, maxIndex]);

  useEffect(() => {
    dispatch({ type: "CLAMP_INDEX", maxIndex });
  }, [maxIndex]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const mediaQueryList = window.matchMedia("(hover: hover)");
    const handleHoverCapabilityChanged = () => {
      dispatch({
        type: "SET_HOVER_CAPABLE",
        hoverCapable: mediaQueryList.matches,
      });
    };

    handleHoverCapabilityChanged();

    if (typeof mediaQueryList.addEventListener === "function") {
      mediaQueryList.addEventListener("change", handleHoverCapabilityChanged);
      return () => {
        mediaQueryList.removeEventListener(
          "change",
          handleHoverCapabilityChanged,
        );
      };
    }

    mediaQueryList.addListener(handleHoverCapabilityChanged);
    return () => {
      mediaQueryList.removeListener(handleHoverCapabilityChanged);
    };
  }, []);

  useEffect(() => {
    if (!state.hoverCapable) {
      clearHideControlsTimeout();
      dispatch({ type: "ACTIVATE_CONTROLS" });
      return;
    }

    activateControls();
    return clearHideControlsTimeout;
  }, [
    activateControls,
    clearHideControlsTimeout,
    state.hoverCapable,
    state.index,
  ]);

  useEffect(() => clearHideControlsTimeout, [clearHideControlsTimeout]);

  const showControls = !state.hoverCapable || state.controlsVisible;
  const showNavigation = hasMultipleImages && showControls;

  return {
    index: state.index,
    showControls,
    showNavigation,
    activateControls,
    deactivateControls,
    handleControlMouseEnter,
    handleControlMouseLeave,
    showPrevious,
    showNext,
  };
};

type ZoomViewerState = {
  loaded: boolean;
  max: number;
  min: number;
  value: number;
};

const INITIAL_VIEWER_STATE: ZoomViewerState = {
  loaded: false,
  max: 1,
  min: 0,
  value: 0,
};

export const Zoom = (props: ZoomProps) => (
  <Dialog
    open
    onOpenChange={(open) => {
      if (!open) props.onClose();
    }}
  >
    <DialogContent className={styles.zoom} aria-describedby={undefined}>
      <DialogTitle className="sr-only">Image viewer</DialogTitle>
      <ZoomViewer {...props} />
    </DialogContent>
  </Dialog>
);

const ZoomViewer: FC<ZoomProps> = ({
  onClose,
  src,
  srcs,
  initialIndex = 0,
}) => {
  const sources = useMemo(
    () => (srcs && srcs.length > 0 ? srcs : src ? [src] : []),
    [src, srcs],
  );
  const maxIndex = Math.max(sources.length - 1, 0);
  const hasMultipleImages = sources.length > 1;
  const viewerElRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<OpenSeadragon.Viewer | null>(null);
  const [viewerState, setViewerState] =
    useState<ZoomViewerState>(INITIAL_VIEWER_STATE);
  const {
    index,
    showControls,
    showNavigation,
    activateControls,
    deactivateControls,
    handleControlMouseEnter,
    handleControlMouseLeave,
    showPrevious,
    showNext,
  } = useZoomControls({
    hasMultipleImages,
    initialIndex,
    maxIndex,
    totalSources: sources.length,
  });
  const currentSrc = sources[index];

  const zoomBy = (amount: number) => {
    if (!viewerRef.current) return;
    const { current: viewer } = viewerRef;
    if (!viewer.viewport) return;
    viewer.viewport.zoomBy(amount);
    viewer.viewport.applyConstraints();
  };

  const handleSliderChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!viewerRef.current) return;
    viewerRef.current.viewport.zoomTo(parseFloat(event.target.value));
  };

  const handleZoomInClicked = () => {
    zoomBy(ZOOM_PER_CLICK);
  };

  const handleZoomOutClicked = () => {
    zoomBy(1 / ZOOM_PER_CLICK);
  };

  useEffect(() => {
    if (!hasMultipleImages) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        activateControls();
        showPrevious();
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        activateControls();
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activateControls, hasMultipleImages, showNext, showPrevious]);

  useEffect(() => {
    if (!viewerElRef.current || !currentSrc) return;

    setViewerState(INITIAL_VIEWER_STATE);

    let destroyed = false;

    const viewer = OpenSeadragon({
      animationTime: 1.5,
      blendTime: 0.0,
      clickDistThreshold: 5,
      clickTimeThreshold: 300,
      constrainDuringPan: false,
      debugMode: false,
      element: viewerElRef.current,
      gestureSettingsTouch: {
        clickToZoom: true,
        flickEnabled: true,
        flickMinSpeed: 20,
        flickMomentum: 0.4,
        pinchToZoom: true,
        scrollToZoom: false,
      },
      immediateRender: false,
      maxZoomPixelRatio: 1.0,
      minZoomImageRatio: 0.9,
      showNavigationControl: false,
      springStiffness: 15.0,
      tileSources: { type: "image", url: currentSrc },
      useCanvas: true,
      visibilityRatio: 1,
      zoomPerClick: ZOOM_PER_CLICK,
      zoomPerScroll: 1.4,
    });

    const handleOpen = () => {
      if (destroyed || !viewer.viewport) return;
      setViewerState({
        loaded: true,
        min: viewer.viewport.getMinZoom(),
        max: viewer.viewport.getMaxZoom(),
        value: viewer.viewport.getZoom(),
      });
    };

    const handleZoom = () => {
      if (destroyed || !viewer.viewport) return;
      setViewerState((prevState) => ({
        ...prevState,
        min: viewer.viewport.getMinZoom(),
        max: viewer.viewport.getMaxZoom(),
        value: viewer.viewport.getZoom(),
      }));
    };

    const handleOpenFailed = () => {
      if (destroyed) return;
      setViewerState((prevState) => ({ ...prevState, loaded: true }));
    };

    viewer.addHandler("open", handleOpen);
    viewer.addHandler("zoom", handleZoom);
    viewer.addHandler("open-failed", handleOpenFailed);

    viewerRef.current = viewer;

    return () => {
      destroyed = true;
      viewer.removeHandler("open", handleOpen);
      viewer.removeHandler("zoom", handleZoom);
      viewer.removeHandler("open-failed", handleOpenFailed);
      viewer.destroy();

      if (viewerRef.current === viewer) {
        viewerRef.current = null;
      }
    };
  }, [currentSrc]);

  if (!currentSrc) {
    return null;
  }

  return (
    <div
      className={styles.viewer}
      style={{ cursor: showControls ? "auto" : "none" }}
      onMouseMove={activateControls}
      onMouseEnter={activateControls}
      onMouseLeave={deactivateControls}
      onTouchStart={activateControls}
    >
      <div
        ref={viewerElRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />

      <PlainButton
        aria-label="Close image"
        className={styles.close}
        data-visible={showControls}
        onClick={onClose}
        onMouseEnter={handleControlMouseEnter}
        onMouseLeave={handleControlMouseLeave}
      >
        <Icon name="close" />
      </PlainButton>
      {hasMultipleImages && (
        <div
          className={styles.count}
          data-iris-size="xsmall"
          data-visible={showControls}
        >
          {index + 1} / {sources.length}
        </div>
      )}

      {hasMultipleImages && (
        <>
          <PlainButton
            className={styles.left}
            aria-label="Previous image"
            onClick={() => {
              activateControls();
              showPrevious();
            }}
            data-visible={showNavigation}
          >
            <Icon name="left" />
          </PlainButton>

          <PlainButton
            className={styles.right}
            aria-label="Next image"
            onClick={() => {
              activateControls();
              showNext();
            }}
            data-visible={showNavigation}
          >
            <Icon name="right" />
          </PlainButton>
        </>
      )}

      {!viewerState.loaded && (
        <div className={styles.loading}>
          <Spinner />
        </div>
      )}
      <div
        className={styles.slider}
        data-visible={showControls}
        onMouseEnter={handleControlMouseEnter}
        onMouseLeave={handleControlMouseLeave}
      >
        <ZoomSlider
          onChange={handleSliderChanged}
          onZoomInClicked={handleZoomInClicked}
          onZoomOutClicked={handleZoomOutClicked}
          min={viewerState.min}
          max={viewerState.max}
          value={viewerState.value}
          step={0.001}
        />
      </div>
    </div>
  );
};

export default Zoom;
