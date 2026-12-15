"use client";

import Image from "next/image";
import { useRef } from "react";
import iconArch from "@/assets/icono-arco.webp";
import iconDinner from "@/assets/icono-cena.webp";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { programme } from "@/lib/wedding";
import { HeartIcon } from "../icons";
import { SectionHeading } from "../SectionHeading";

const ICONS = { arch: iconArch, dinner: iconDinner } as const;

export function TheDay() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);

        // date strip: neighbouring days fan out from the heart
        const strip = gsap.timeline({
          scrollTrigger: { trigger: q(".date-strip")[0], start: "top 88%", toggleActions: "play none none none" },
          defaults: { ease: "expo.out" },
        });
        strip
          .from(q(".date-strip .heart"), { scale: 0, rotate: -25, duration: 1.3, ease: "back.out(2.6)" })
          .from(q(".date-strip .d-l"), { x: 30, autoAlpha: 0, duration: 1.2, stagger: { each: 0.12, from: "end" } }, 0.25)
          .from(q(".date-strip .d-r"), { x: -30, autoAlpha: 0, duration: 1.2, stagger: 0.12 }, 0.25);

        // the timeline thread draws itself with the scroll
        gsap.from(q(".timeline-thread"), {
          scaleY: 0,
          ease: "none",
          scrollTrigger: { trigger: q(".timeline")[0], start: "top 80%", end: "bottom 60%", scrub: true },
        });

        // each moment arrives from its own side of the thread
        q(".t-item").forEach((item) => {
          const right = item.classList.contains("right");
          const tl = gsap.timeline({
            scrollTrigger: { trigger: item, start: "top 84%", toggleActions: "play none none none" },
            defaults: { ease: "expo.out" },
          });
          tl.from(item.querySelector(".heart-m"), { scale: 0, duration: 1, ease: "back.out(3)" })
            .from(item.querySelector(".icon"), { autoAlpha: 0, rotate: right ? 20 : -20, scale: 0.6, duration: 1.4 }, 0.1)
            .from(item.querySelectorAll(".t-time, .t-name"), { x: right ? 40 : -40, autoAlpha: 0, duration: 1.3, stagger: 0.1 }, 0.2);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="the-day" className="the-day" aria-labelledby="day-title">
      <SectionHeading
        eyebrow="Programme · Wednesday 20 January"
        title="The Day"
        titleId="day-title"
        subtitle="Our wedding day, from the ceremony to lunch together."
        ornament={false}
      />
      <div ref={root}>
        <div className="date-strip" aria-hidden="true">
          <span className="d-l">18</span>
          <span className="d-l">19</span>
          <span className="heart">
            <HeartIcon />
            <span>20</span>
          </span>
          <span className="d-r">21</span>
          <span className="d-r">22</span>
        </div>
        <div className="timeline">
          <span className="timeline-thread" aria-hidden="true" />
          <ol>
          {programme.map((it, i) => (
            <li key={it.name} className={`t-item${i % 2 === 1 ? " right" : ""}`}>
              <span className="heart-m" aria-hidden="true">
                <HeartIcon />
              </span>
              <Image className="icon" src={ICONS[it.icon]} alt="" sizes="58px" />
              <div className={`t-time${it.time.length > 9 ? " long" : ""}`}>{it.time}</div>
              <div className="t-name">{it.name}</div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
