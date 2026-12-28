import { useRouter } from "next/router";
import { FC, useEffect, useRef, useState } from "react";

export const Loader: FC = () => {
  const router = useRouter();
  const [progress, setProgress] = useState<number | null>(null);

  const progressRef = useRef<number | null>(null);
  const inFlightCount = useRef(0);
  const shownAt = useRef<number | null>(null);
  const startTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trickleTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const START_DELAY = 120;
  const MIN_VISIBLE = 240;
  const TRICKLE_INTERVAL = 180;

  const clearStartTimer = () => {
    if (!startTimer.current) return;
    clearTimeout(startTimer.current);
    startTimer.current = null;
  };

  const clearTrickleTimer = () => {
    if (!trickleTimer.current) return;
    clearInterval(trickleTimer.current);
    trickleTimer.current = null;
  };

  const clearFinishTimer = () => {
    if (!finishTimer.current) return;
    clearTimeout(finishTimer.current);
    finishTimer.current = null;
  };

  const start = () => {
    if (startTimer.current || progressRef.current !== null) return;

    startTimer.current = setTimeout(() => {
      startTimer.current = null;
      shownAt.current = Date.now();
      setProgress(8);

      trickleTimer.current = setInterval(() => {
        setProgress((value) => {
          if (value === null) return value;
          if (value >= 90) return value;

          const step = value < 30 ? 10 : value < 60 ? 6 : value < 80 ? 3 : 1.5;

          return Math.min(90, value + step);
        });
      }, TRICKLE_INTERVAL);
    }, START_DELAY);
  };

  const finish = () => {
    clearStartTimer();
    clearTrickleTimer();
    clearFinishTimer();

    if (progressRef.current === null) return;

    const visibleFor = shownAt.current ? Date.now() - shownAt.current : 0;
    const remainingVisible = Math.max(0, MIN_VISIBLE - visibleFor);

    finishTimer.current = setTimeout(() => {
      setProgress(100);

      finishTimer.current = setTimeout(() => {
        shownAt.current = null;
        setProgress(null);
      }, 180);
    }, remainingVisible);
  };

  useEffect(() => {
    const handleRouteChangeStart = () => {
      inFlightCount.current += 1;
      start();
    };

    const handleRouteDone = () => {
      inFlightCount.current = Math.max(0, inFlightCount.current - 1);
      if (inFlightCount.current !== 0) return;
      finish();
    };

    router.events.on("routeChangeStart", handleRouteChangeStart);
    router.events.on("routeChangeComplete", handleRouteDone);
    router.events.on("routeChangeError", handleRouteDone);

    return () => {
      router.events.off("routeChangeStart", handleRouteChangeStart);
      router.events.off("routeChangeComplete", handleRouteDone);
      router.events.off("routeChangeError", handleRouteDone);
      clearStartTimer();
      clearTrickleTimer();
      clearFinishTimer();
    };
  }, [router.events]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  return (
    <div
      className="route-progress"
      style={{
        transform: "scaleX(" + (progress ?? 0) / 100 + ")",
        opacity: progress === null ? 0 : 1,
      }}
    />
  );
};
