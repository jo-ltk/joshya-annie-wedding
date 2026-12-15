"use client";

import Image from "next/image";
import { useRef } from "react";
import dressArt from "@/assets/boda-floral-arco.webp";
import leaves from "@/assets/cenefa-hojas-1.webp";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";
import { SectionHeading } from "../SectionHeading";
import { ClipReveal } from "../motion/ClipReveal";

export function DressCode() {
  const word = useRef<HTMLDivElement>(null);

  // FORMAL: letters gather in from a wide, airy spacing
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const split = SplitText.create(word.current, { type: "chars" });
        gsap.from(split.chars, {
          autoAlpha: 0,
          x: (i: number) => (i - (split.chars.length - 1) / 2) * 26,
          y: 10,
          filter: "blur(8px)",
          duration: 1.8,
          ease: "expo.out",
          stagger: { each: 0.06, from: "center" },
          scrollTrigger: { trigger: word.current, start: "top 88%", toggleActions: "play none none none" },
        });
      });
      return () => mm.revert();
    },
    { scope: word },
  );

  return (
    <section id="dress-code" className="dress-code" aria-labelledby="dress-title">
      <SectionHeading title="Dress Code" titleId="dress-title" ornament={false} />
      <div className="dress-panel">
        <ClipReveal from="center" zoom={1} duration={2}>
          <Image className="border-art" src={leaves} alt="" aria-hidden="true" sizes="(max-width: 480px) 92vw, 360px" />
        </ClipReveal>
        <div ref={word} className="dress-code-word">
          FORMAL
        </div>
        <p className="dress-note">Dress for a celebration under the Kerala sky.</p>
        <ClipReveal className="dress-img" from="up" zoom={1.15}>
          <Image
            src={dressArt}
            alt="Watercolour painting of a floral wedding arch with formally dressed guests"
            sizes="(max-width: 480px) 92vw, 360px"
          />
        </ClipReveal>
      </div>
    </section>
  );
}
