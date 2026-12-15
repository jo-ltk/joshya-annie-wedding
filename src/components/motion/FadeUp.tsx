"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  y?: number;
  delay?: number;
  /** stagger direct children instead of moving the wrapper as one block */
  stagger?: number;
  start?: string;
  scale?: number;
};

/** Gentle rise-and-fade on scroll. With `stagger`, animates each direct child in turn. */
export function FadeUp({ children, className, style, y = 30, delay = 0, stagger, start = "top 88%", scale = 1 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(stagger ? el.children : el, {
          y,
          opacity: 0,
          scale,
          duration: 1.3,
          delay,
          stagger,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start, toggleActions: "play none none none" },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
