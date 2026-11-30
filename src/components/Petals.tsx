"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { gsap } from "@/lib/gsap";
import { useInvite } from "./InviteProvider";

const COLOURS = ["#F2C4CC", "#EBB3BE", "#F6DCCB", "#FFF6EE", "#E9C6A5"];
const PETAL_SVG = (fill: string) =>
  `<svg viewBox="0 0 10 13"><path d="M5 0C8.5 3 10 7 7.6 11 6.3 13 3.7 13 2.4 11 0 7 1.5 3 5 0Z" fill="${fill}"/><path d="M5 1.5V11" stroke="rgba(185,106,74,.25)" stroke-width=".5"/></svg>`;

/** A small shower of petals thrown up from an element (e.g. on Save the Date), then drifting down. */
export function petalBurst(from: Element, count = 18) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = from.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    const size = 9 + Math.random() * 8;
    el.className = "petal-burst";
    el.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size * 1.3}px`;
    el.innerHTML = PETAL_SVG(COLOURS[i % COLOURS.length]);
    document.body.appendChild(el);

    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2; // mostly upward fan
    const dist = 90 + Math.random() * 130;
    const peakX = Math.cos(angle) * dist;
    const peakY = Math.sin(angle) * dist;
    gsap
      .timeline({ onComplete: () => el.remove() })
      .set(el, { xPercent: -50, yPercent: -50, scale: 0.3, rotate: Math.random() * 360 })
      .to(el, { x: peakX, y: peakY, scale: 1, duration: 0.7 + Math.random() * 0.3, ease: "power3.out" })
      .to(el, {
        x: peakX + (Math.random() - 0.5) * 90,
        y: peakY + 220 + Math.random() * 160,
        rotate: `+=${(Math.random() - 0.5) * 540}`,
        opacity: 0,
        duration: 1.8 + Math.random() * 1.2,
        ease: "power1.in",
      });
  }
}

type Petal = { left: number; size: number; opacity: number; fall: number; delay: number; sway: number; colour: string };

/** Falling petals — CSS-animated (compositor only), generated on the client after the envelope opens. */
export function Petals() {
  const { opened } = useInvite();
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    if (!opened || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = window.innerWidth < 640 ? 9 : 14;
    // random values are created after mount, so server and client markup always agree
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPetals(
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 96,
        size: 9 + Math.random() * 7,
        opacity: 0.55 + Math.random() * 0.35,
        fall: 13 + Math.random() * 10,
        delay: -Math.random() * 20,
        sway: 2.6 + Math.random() * 2.4,
        colour: COLOURS[i % COLOURS.length],
      })),
    );
  }, [opened]);

  return (
    <div className="petals" aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 1.3,
              opacity: p.opacity,
              animationDuration: `${p.fall}s`,
              animationDelay: `${p.delay}s`,
            } as CSSProperties
          }
        >
          <i style={{ animationDuration: `${p.sway}s` }}>
            <svg viewBox="0 0 10 13">
              <path d="M5 0C8.5 3 10 7 7.6 11 6.3 13 3.7 13 2.4 11 0 7 1.5 3 5 0Z" fill={p.colour} />
              <path d="M5 1.5V11" stroke="rgba(185,106,74,.25)" strokeWidth=".5" />
            </svg>
          </i>
        </span>
      ))}
    </div>
  );
}
