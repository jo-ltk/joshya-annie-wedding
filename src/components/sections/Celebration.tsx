"use client";

import Image from "next/image";
import { useRef } from "react";
import fountain from "@/assets/fuente-jardin-mediterraneo.webp";
import venueArt from "@/assets/venue.webp";
import villa from "@/assets/villa-mediterranea.webp";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { date, venue } from "@/lib/wedding";
import { SectionHeading } from "../SectionHeading";
import { ClipReveal } from "../motion/ClipReveal";
import { Parallax } from "../motion/Parallax";

export function Celebration() {
  const card = useRef<HTMLDivElement>(null);

  // the olive card rises out of the page with a slight perspective tilt, then its contents cascade in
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
          .from(q(".fountain"), { scale: 0.7, autoAlpha: 0, y: 20, duration: 1.6 }, 0.35)
          .from(q(".card-line"), { y: 22, autoAlpha: 0, filter: "blur(6px)", duration: 1.2, stagger: 0.1 }, 0.55)
          .from(q(".rule"), { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, 0.9);
      });
      return () => mm.revert();
    },
    { scope: card },
  );

  return (
    <section id="celebration" className="celebration" aria-labelledby="celebration-title">
      <SectionHeading eyebrow="Ceremony & Celebration" title="The Celebration" titleId="celebration-title" />

      <ClipReveal className="loc-art" from="arch" zoom={1.12}>
        <Image
          src={venueArt}
          alt="Watercolour painting of the wedding venue — a floral arch and draped aisle lined with chairs and lanterns"
          sizes="(max-width: 480px) 92vw, 400px"
        />
      </ClipReveal>

      <div ref={card} className="celeb-card">
        <Image className="fountain" src={fountain} alt="Painted floral garden fountain" sizes="170px" />
        <p className="eyebrow card-line" style={{ marginTop: 16 }}>
          The Ceremony
        </p>
        <div className="venue-script card-line">{venue.name}</div>
        <p className="addr card-line">
          {venue.area}
          <br />
          {venue.region}
        </p>
        <p className="card-line">A wedding ceremony at {venue.name}, followed by lunch.</p>
        <div className="rule" aria-hidden="true" />
        <p className="when card-line">
          {date.full}
          <br />
          {date.time}
        </p>
        <a className="map-link card-line" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z" />
            <circle cx="12" cy="10" r="2.6" />
          </svg>
          View on Google Maps
        </a>
      </div>

      <ClipReveal className="villa-divider" from="center" zoom={1}>
        <Parallax speed={9} scaleFrom={1.18}>
          <Image src={villa} alt="Painted Mediterranean villa among cypress trees and hills" sizes="(max-width: 480px) 100vw, 480px" />
        </Parallax>
      </ClipReveal>
    </section>
  );
}
