"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

// Two hand-drawn lines — one sage, one rose — wander in from either side and meet as a heart.
// Each line slips under its lobe to the heart's tip, then traces its half of the heart up to the cleft.
const LEFT = "M6 58 C40 30 70 86 100 66 C122 52 132 104 160 96 C146 84 126 70 126 54 C126 40 146 34 160 48";
const RIGHT = "M314 58 C280 30 250 86 220 66 C198 52 188 104 160 96 C174 84 194 70 194 54 C194 40 174 34 160 48";
const HEART = "M160 96 C146 84 126 70 126 54 C126 40 146 34 160 48 C174 34 194 40 194 54 C194 70 174 84 160 96Z";

/** Scroll-drawn ornament for Our Story: two paths that become one. */
export function TwoPaths() {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(ref);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ref.current, start: "top 88%", end: "bottom 55%", scrub: 1 },
        });
        tl.fromTo(q(".tp-line"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "power1.inOut", duration: 1 })
          .fromTo(q(".tp-fill"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, ease: "back.out(2)", duration: 0.25 }, 0.9)
          .fromTo(q(".tp-glint"), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, ease: "back.out(3)", duration: 0.2 }, 1.05);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <svg ref={ref} className="two-paths" viewBox="0 0 320 110" aria-hidden="true">
      <path className="tp-fill" d={HEART} />
      <path className="tp-line l" d={LEFT} pathLength={1} />
      <path className="tp-line r" d={RIGHT} pathLength={1} />
      <path className="tp-glint" d="M160 30 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4Z" />
    </svg>
  );
}
