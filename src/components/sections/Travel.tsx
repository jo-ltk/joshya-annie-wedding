"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import suitcase from "@/assets/travel-suitcase.webp";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { travel, venue } from "@/lib/wedding";
import { SectionHeading } from "../SectionHeading";
import { ClipReveal } from "../motion/ClipReveal";

const ICONS = {
  air: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 13.5 21 7.2c.9-.3 1.6.8.9 1.4l-6.6 5.6-1.2 6.3c-.1.6-.9.7-1.2.2l-2.3-4-3.8 1.4-.8 2.3c-.2.5-.9.5-1.1 0L3.6 17l-1.9-1.6c-.5-.4-.3-1.2.3-1.4Z" />
    </svg>
  ),
  train: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="3" width="14" height="14" rx="3" />
      <path d="M5 10h14M9 21l1.5-4M15 21l-1.5-4" />
      <circle cx="9" cy="13.5" r=".9" />
      <circle cx="15" cy="13.5" r=".9" />
    </svg>
  ),
  car: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 16v-3.5L6 7.5C6.3 6.6 7.1 6 8 6h8c.9 0 1.7.6 2 1.5l2 5V16" />
      <path d="M3 16h18v2.5a.5.5 0 0 1-.5.5H18M6 19H3.5a.5.5 0 0 1-.5-.5V16M4.5 12.5h15" />
      <circle cx="7.5" cy="16" r="1.6" />
      <circle cx="16.5" cy="16" r="1.6" />
    </svg>
  ),
} as const;

export function Travel() {
  const card = useRef<HTMLDivElement>(null);

  // same entrance as The Celebration card: it rises with a slight tilt, then each way of travel cascades in
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(card);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: card.current, start: "top 85%", toggleActions: "play none none none" },
          defaults: { ease: "expo.out" },
        });
        tl.from(card.current, { y: 80, rotateX: 14, autoAlpha: 0, transformPerspective: 1100, duration: 1.8 })
          .from(q(".travel-icon"), { scale: 0.5, autoAlpha: 0, duration: 1.2, stagger: 0.25, ease: "back.out(2)" }, 0.4)
          .from(q(".card-line"), { y: 22, autoAlpha: 0, filter: "blur(6px)", duration: 1.2, stagger: 0.08 }, 0.5)
          .from(q(".rule"), { scaleX: 0, duration: 1.4, ease: "expo.inOut", stagger: 0.2 }, 0.9);
      });
      return () => mm.revert();
    },
    { scope: card },
  );

  return (
    <section id="travel" className="travel" aria-labelledby="travel-title">
      <SectionHeading eyebrow="How to reach us" title="Getting There" titleId="travel-title" />

      <ClipReveal className="loc-art travel-art" from="arch" zoom={1.12}>
        <Image
          src={suitcase}
          alt="Painted vintage suitcase with a straw hat, map and camera on a terrace overlooking the sea"
          sizes="(max-width: 480px) 92vw, 400px"
        />
      </ClipReveal>

      <div ref={card} className="celeb-card travel-card">
        {travel.map((t, i) => (
          <Fragment key={t.mode}>
            {i > 0 && <div className="rule" aria-hidden="true" />}
            <div className="travel-mode">
              <span className="travel-icon">{ICONS[t.mode]}</span>
              <p className="eyebrow card-line">{t.title}</p>
              <div className="travel-place card-line">{t.place}</div>
              <p className="card-line">{t.details}</p>
            </div>
          </Fragment>
        ))}
        <a className="map-link card-line" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z" />
            <circle cx="12" cy="10" r="2.6" />
          </svg>
          Get Directions
        </a>
      </div>
    </section>
  );
}
