"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

const SHAPES = {
  up: "inset(100% 0% 0% 0%)",
  down: "inset(0% 0% 100% 0%)",
  center: "inset(0% 50% 0% 50%)",
  iris: "inset(22% 22% 22% 22% round 50%)",
  arch: "inset(40% 10% 0% 10% round 50% 50% 0 0)",
} as const;

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  from?: keyof typeof SHAPES;
  /** inner content zooms out from this scale while the mask opens */
  zoom?: number;
  duration?: number;
  delay?: number;
  start?: string;
};

/** Image/element revealed through an animated clip-path mask, with an optional inner zoom. */
export function ClipReveal({
  children,
  className,
  style,
  from = "up",
  zoom = 1.18,
  duration = 1.8,
  delay = 0,
  start = "top 85%",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({
          delay,
          scrollTrigger: { trigger: el, start, toggleActions: "play none none none" },
          defaults: { duration, ease: "expo.inOut" },
        });
        tl.fromTo(
          el,
          { clipPath: SHAPES[from] },
          { clipPath: "inset(0% 0% 0% 0% round 0% 0% 0 0)", clearProps: "clipPath" },
        );
        if (zoom !== 1) tl.from(inner.current, { scale: zoom, duration: duration + 0.6, ease: "expo.out" }, 0);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className} style={style}>
      <div ref={inner} className="clip-inner">
        {children}
      </div>
    </div>
  );
}
