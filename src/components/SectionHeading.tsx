"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import divider from "@/assets/floral-divider.webp";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

type Props = {
  eyebrow?: string;
  title: string;
  titleId?: string;
  subtitle?: string;
  /** floral ornament under the title; pass false to omit */
  ornament?: StaticImageData | false;
  className?: string;
};

/** Eyebrow + display title + ornament, revealed as one choreographed timeline. */
export function SectionHeading({ eyebrow, title, titleId, subtitle, ornament = divider, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(el);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 86%", toggleActions: "play none none none" },
          defaults: { ease: "expo.out" },
        });
        const eb = q(".eyebrow");
        if (eb.length) tl.from(eb, { opacity: 0, letterSpacing: "0.9em", duration: 1.6 }, 0);

        const split = SplitText.create(q(".h-display"), { type: "words,chars", mask: "words", wordsClass: "nm-word" });
        tl.from(split.chars, { yPercent: 115, rotate: 8, duration: 1.2, stagger: 0.04 }, 0.1);

        const orn = q(".divider-img");
        if (orn.length)
          tl.fromTo(
            orn,
            { clipPath: "inset(0% 50% 0% 50%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut" },
            0.35,
          );
        const sub = q(".subtitle");
        if (sub.length) tl.from(sub, { opacity: 0, y: 14, filter: "blur(6px)", duration: 1.2 }, 0.55);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={titleId} className="h-display" style={eyebrow ? { marginTop: 10 } : undefined}>
        {title}
      </h2>
      {subtitle && <p className="subtitle">{subtitle}</p>}
      {ornament && <Image className="divider-img" src={ornament} alt="" aria-hidden="true" sizes="150px" />}
    </div>
  );
}
