"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.2 });
  // iOS Safari fires a resize whenever its toolbars collapse while scrolling; without this
  // ScrollTrigger refreshes mid-scroll and the page visibly jumps/glitches.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Media queries shared by every animated component (used with gsap.matchMedia). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  /** mouse/trackpad devices only: scroll-scrubbed parallax is skipped on touch, where it stutters */
  fine: "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
