"use client";

import Image from "next/image";
import { useRef } from "react";
import frame from "@/assets/gift-frame.webp";
import windowArt from "@/assets/ventana-mediterranea-flores.webp";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { SectionHeading } from "../SectionHeading";
import { FadeUp } from "../motion/FadeUp";
import { SplitReveal } from "../motion/SplitReveal";

export function LittleNote() {
  const wrap = useRef<HTMLDivElement>(null);

  // the floral wreath blooms open, then turns gently as the note scrolls by
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(wrap);
        gsap.from(q(".frame-bloom"), {
          scale: 0.55,
          rotate: -35,
          autoAlpha: 0,
          duration: 2.4,
          ease: "expo.out",
          scrollTrigger: { trigger: wrap.current, start: "top 82%", toggleActions: "play none none none" },
        });
        if (window.matchMedia(MQ.fine).matches) gsap.fromTo(
          q(".frame-turn"),
          { rotate: -6 },
          {
            rotate: 8,
            ease: "none",
            scrollTrigger: { trigger: wrap.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: wrap },
  );

  return (
    <section id="note" className="note" aria-labelledby="note-title">
      <SectionHeading eyebrow="From our hearts" title="A Little Note" titleId="note-title" ornament={false} />
      <div ref={wrap} className="gift-wrap">
        <div className="frame-turn">
          <div className="frame-bloom">
            <Image className="frame" src={frame} alt="" aria-hidden="true" sizes="(max-width: 480px) 88vw, 340px" quality={80} />
          </div>
        </div>
        <div className="gift-inner">
          <SplitReveal className="gift-script" split="words">
            It wouldn&rsquo;t be our day without you.
          </SplitReveal>
          <SplitReveal>
            Of all the days we have dreamed of, this is the one we have dreamed of most, and it would not feel whole
            without the people who shaped our story.
          </SplitReveal>
          <SplitReveal>
            So come laugh with us, share a meal with us, and stay a little longer. Bring your blessings, your smiles and
            your stories; we&rsquo;ll take care of the rest.
          </SplitReveal>
          <FadeUp y={50} scale={0.92}>
            <Image
              className="gift-window"
              src={windowArt}
              alt="Painted Mediterranean window with flowers"
              sizes="210px"
            />
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
