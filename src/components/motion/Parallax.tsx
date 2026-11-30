"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** yPercent travelled across the viewport: positive drifts down (slower), negative rises (faster) */
  speed?: number;
  /** optional scale at the start of the travel, easing to 1 */
  scaleFrom?: number;
  /** optional horizontal drift in percent */
  xSpeed?: number;
};

/** Scroll-scrubbed depth layer (mouse/trackpad only; static on touch for smooth iPhone scrolling). Wrap an image or decoration to make it move at its own speed. */
export function Parallax({
  children,
  className,
  style,
  speed = 12,
  scaleFrom,
  xSpeed = 0,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.fine, () => {
        const f = 1;
        gsap.fromTo(
          el,
          { yPercent: -speed * f, xPercent: -xSpeed * f, scale: scaleFrom ?? 1 },
          {
            yPercent: speed * f,
            xPercent: xSpeed * f,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className} style={{ willChange: "transform", ...style }}>
      {children}
    </div>
  );
}
