"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

type Tag = "p" | "div" | "h1" | "h2" | "h3" | "span";

type Props = {
  as?: Tag;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** lines: masked line-by-line rise · chars: masked letter cascade · words: soft word fade */
  split?: "lines" | "chars" | "words";
  delay?: number;
  stagger?: number;
  duration?: number;
  start?: string;
  id?: string;
};

/** Text that reveals itself (masked) as it scrolls into view. */
export function SplitReveal({
  as: Tag = "p",
  children,
  className,
  style,
  split = "lines",
  delay = 0,
  stagger,
  duration = 1.3,
  start = "top 88%",
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        SplitText.create(el, {
          type: split === "chars" ? "words,chars" : split,
          mask: split === "chars" ? "words" : split === "lines" ? "lines" : undefined,
          autoSplit: true,
          onSplit(self) {
            const targets = split === "chars" ? self.chars : split === "words" ? self.words : self.lines;
            const fromVars: gsap.TweenVars =
              split === "words"
                ? { opacity: 0, y: 14, filter: "blur(6px)" }
                : { yPercent: 110, rotate: split === "chars" ? 6 : 0 };
            return gsap.from(targets, {
              ...fromVars,
              duration,
              delay,
              ease: "expo.out",
              stagger: stagger ?? (split === "chars" ? 0.035 : split === "words" ? 0.05 : 0.11),
              scrollTrigger: { trigger: el, start, toggleActions: "play none none none" },
            });
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref as never} className={className} style={style} id={id}>
      {children}
    </Tag>
  );
}
