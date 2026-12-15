"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

// A slightly irregular wax outline, computed once (deterministic, so server and client markup match).
const BLOB = (() => {
  const pts: string[] = [];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 44 + Math.sin(i * 2.7) * 1.8 + Math.cos(i * 1.3) * 1.4;
    pts.push(`${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join(" L")}Z`;
})();

/** Closing wax seal — the opening monogram returns and presses into the paper. */
export function WaxSeal() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(ref);
        gsap
          .timeline({ scrollTrigger: { trigger: ref.current, start: "top 92%", toggleActions: "play none none none" } })
          .from(q(".seal-body"), { autoAlpha: 0, scale: 2.1, rotate: -28, y: -26, duration: 0.6, ease: "power4.in" })
          .to(q(".seal-body"), { scaleX: 1.07, scaleY: 0.94, duration: 0.09, ease: "power1.out" })
          .to(q(".seal-body"), { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.45)" })
          .fromTo(q(".seal-ring"), { scale: 0.7, opacity: 0.5 }, { scale: 1.9, opacity: 0, duration: 1.3, ease: "expo.out" }, "<")
          .from(q(".seal-mono"), { opacity: 0, duration: 0.9, ease: "power2.out" }, "<0.1");
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="seal" aria-hidden="true">
      <span className="seal-ring" />
      <svg className="seal-body" viewBox="0 0 100 100">
        <defs>
          <radialGradient id="seal-wax" cx="36%" cy="30%" r="75%">
            <stop offset="0" stopColor="#6a7a48" />
            <stop offset="0.45" stopColor="#3e4a2b" />
            <stop offset="1" stopColor="#252d1b" />
          </radialGradient>
        </defs>
        <path d={BLOB} fill="url(#seal-wax)" />
        <circle cx="50" cy="50" r="33" fill="none" stroke="rgba(20,26,14,.55)" strokeWidth="1.6" />
        <circle cx="50" cy="50.8" r="33" fill="none" stroke="rgba(233,220,174,.22)" strokeWidth="0.8" />
        <text className="seal-mono" x="50" y="59" textAnchor="middle">
          J&amp;A
        </text>
      </svg>
    </div>
  );
}
