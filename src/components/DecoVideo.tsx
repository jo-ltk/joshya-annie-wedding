"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

type Props = {
  src: string;
  className?: string;
  playbackRate?: number;
  preload?: "auto" | "metadata" | "none";
  poster?: string;
};

/**
 * Silent looping decorative video. Stays invisible until it is actually playing
 * (so the painted poster/still underneath is what people see on slow connections),
 * and removes itself if the file fails to load.
 */
export const DecoVideo = forwardRef<HTMLVideoElement, Props>(function DecoVideo(
  { src, className, playbackRate = 1, preload = "metadata", poster },
  forwarded,
) {
  const ref = useRef<HTMLVideoElement>(null);
  useImperativeHandle(forwarded, () => ref.current as HTMLVideoElement);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // React does not reliably serialise `muted`; iOS needs it for autoplay
    const rate = () => {
      try {
        v.playbackRate = playbackRate;
      } catch {}
    };
    const onPlaying = () => setLive(true);
    const onError = () => setFailed(true);
    v.addEventListener("loadedmetadata", rate);
    v.addEventListener("play", rate);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("error", onError, true);
    rate();
    // nudge autoplay for webviews that ignore the attribute
    const t = window.setTimeout(() => v.play().catch(() => {}), 1200);
    return () => {
      window.clearTimeout(t);
      v.removeEventListener("loadedmetadata", rate);
      v.removeEventListener("play", rate);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("error", onError, true);
    };
  }, [playbackRate]);

  if (failed) return null;

  return (
    <video
      ref={ref}
      className={`${className ?? ""}${live ? " live" : ""}`}
      data-deco=""
      autoPlay
      muted
      loop
      playsInline
      preload={preload}
      poster={poster}
      aria-hidden="true"
      tabIndex={-1}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
});
