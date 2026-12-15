"use client";

import Image from "next/image";
import { useRef } from "react";
import clouds from "@/assets/nubes-impasto.webp";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { couple, story } from "@/lib/wedding";
import { SectionHeading } from "../SectionHeading";
import { Parallax } from "../motion/Parallax";
import { SplitReveal } from "../motion/SplitReveal";
import { TwoPaths } from "../TwoPaths";

export function Story() {
  const sign = useRef<HTMLDivElement>(null);

  // the signature writes itself left to right
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          sign.current,
          { clipPath: "inset(-20px 100% -20px -30px)" },
          {
            clipPath: "inset(-20px -30px -20px -30px)",
            duration: 2.8,
            ease: "power2.inOut",
            scrollTrigger: { trigger: sign.current, start: "top 90%", toggleActions: "play none none none" },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: sign },
  );

  return (
    <section id="story" className="story" aria-labelledby="story-title">
      <div className="clouds-band" aria-hidden="true">
        <Parallax speed={18} xSpeed={4}>
          <Image className="clouds" src={clouds} alt="" sizes="(max-width: 480px) 110vw, 530px" />
        </Parallax>
      </div>
      <SectionHeading title="Our Story" titleId="story-title" className="story-heading" />
      <div className="story-body">
        {story.map((line, i) => (
          <SplitReveal key={i} className="body" delay={0.05}>
            {line}
          </SplitReveal>
        ))}
      </div>
      <TwoPaths />
      <div ref={sign} className="sign">
        {couple.signature}
      </div>
    </section>
  );
}
