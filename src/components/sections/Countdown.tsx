"use client";

import Image from "next/image";
import { memo, useEffect, useRef, useState } from "react";
import frameArt from "@/assets/marco-azul-impasto.webp";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { WEDDING_ISO } from "@/lib/wedding";
import { SectionHeading } from "../SectionHeading";

const TARGET = new Date(WEDDING_ISO).getTime();
const pad = (n: number) => String(n).padStart(2, "0");
type Parts = { d: string; h: string; m: string; s: string; done: boolean };
const EMPTY: Parts = { d: "--", h: "--", m: "--", s: "--", done: false };

function compute(): Parts {
  const diff = TARGET - Date.now();
  if (diff <= 0) return { d: "00", h: "00", m: "00", s: "00", done: true };
  return {
    d: pad(Math.floor(diff / 86_400_000)),
    h: pad(Math.floor(diff / 3_600_000) % 24),
    m: pad(Math.floor(diff / 60_000) % 60),
    s: pad(Math.floor(diff / 1000) % 60),
    done: false,
  };
}

/** A digit pair that drops in whenever it changes (re-keyed span replays the CSS animation). */
const Digit = memo(function Digit({ value, label }: { value: string; label: string }) {
  return (
    <div className="count-cell">
      <span className="count-num-wrap">
        <span key={value} className={`count-num${value === "--" ? "" : " tk"}`}>
          {value}
        </span>
      </span>
      <span className="count-lab">{label}</span>
    </div>
  );
});

export function Countdown() {
  // server + first client render show "--" so hydration matches; real values arrive after mount
  const [t, setT] = useState<Parts>(EMPTY);
  const frame = useRef<HTMLDivElement>(null);
  const sway = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let id = 0;
    const tick = () => {
      const next = compute();
      setT(next);
      if (next.done) window.clearInterval(id);
    };
    tick();
    id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(frame);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: frame.current, start: "top 82%", toggleActions: "play none none none" },
          defaults: { ease: "expo.out" },
        });
        tl.from(frame.current, { autoAlpha: 0, scale: 0.82, rotate: -4, y: 40, duration: 1.8 })
          .from(q(".count-cell"), { autoAlpha: 0, y: 18, duration: 1.1, stagger: 0.12 }, 0.5)
          .from(q(".count-rule"), { scale: 0, duration: 1.4, ease: "expo.inOut", stagger: 0.1 }, 0.6);
        // a slow sway as it passes through the viewport adds depth without distracting from the numbers
        if (window.matchMedia(MQ.fine).matches) gsap.fromTo(
          sway.current,
          { rotate: -1.5 },
          {
            rotate: 1.5,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: sway.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: sway },
  );

  return (
    <section id="countdown" className="countdown" aria-labelledby="countdown-title">
      <SectionHeading eyebrow="The wait begins" title="Countdown" titleId="countdown-title" subtitle="Until 20 January 2027" ornament={false} />
      <div ref={sway} className="count-sway">
      <div ref={frame} className="count-frame" role="timer" aria-live="off">
        <Image className="count-frame-art" src={frameArt} alt="" aria-hidden="true" fill sizes="340px" />
        <span className="count-rule v" aria-hidden="true" />
        <span className="count-rule h" aria-hidden="true" />
        <Digit value={t.d} label="Days" />
        <Digit value={t.h} label="Hours" />
        <Digit value={t.m} label="Minutes" />
        <Digit value={t.s} label="Seconds" />
      </div>
      </div>
      {t.done && <p className="begun">The celebration has begun</p>}
    </section>
  );
}
