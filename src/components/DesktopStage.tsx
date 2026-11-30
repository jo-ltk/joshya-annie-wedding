"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import heroStill from "@/assets/hero-still.jpg";
import ramaFloral from "@/assets/rama-floral.webp";
import roseBR from "@/assets/roses-bottom-right.webp";
import roseTL from "@/assets/roses-top-left.webp";
import ramita from "@/assets/ramita.webp";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { couple, date, navSections } from "@/lib/wedding";
import { useInvite } from "./InviteProvider";

/**
 * Wide-screen stage around the invitation column (hidden below 1024px):
 * a softly blurred painted backdrop, florals drifting at different depths,
 * and a quiet chapter navigation with scroll progress.
 */
export function DesktopStage() {
  const { opened, scrollTo } = useInvite();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>("top");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const q = gsap.utils.selector(root);
        // depth: each floral travels a different distance over the whole page
        q("[data-depth]").forEach((el) => {
          const d = Number((el as HTMLElement).dataset.depth);
          gsap.to(el, {
            yPercent: -d * 120,
            rotate: d * 18,
            ease: "none",
            scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1 },
          });
        });
        gsap.to(q(".stage-bg"), {
          yPercent: -8,
          scale: 1.08,
          ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: true },
        });
        gsap.to(q(".progress-fill"), {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // reveal the side chrome together with the hero
  useGSAP(
    () => {
      if (!opened) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const q = gsap.utils.selector(root);
        gsap
          .timeline({ delay: 0.8, defaults: { ease: "expo.out" } })
          .from(q(".stage-float"), { autoAlpha: 0, scale: 0.6, duration: 2.4, stagger: 0.15 })
          .from(q(".stage-nav li, .stage-mark > *"), { autoAlpha: 0, x: -20, duration: 1.2, stagger: 0.06 }, 0.6);
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [opened] },
  );

  // highlight the chapter currently in view
  useEffect(() => {
    const triggers = navSections.map(({ id }) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setActive(id),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <div ref={root} className="stage" aria-hidden={!opened}>
      <div className="stage-bg-wrap" aria-hidden="true">
        <Image className="stage-bg" src={heroStill} alt="" fill sizes="100vw" quality={70} placeholder="blur" />
        <div className="stage-veil" />
      </div>

      <div className="stage-floats" aria-hidden="true">
        <Image className="stage-float f1" data-depth="0.6" src={ramaFloral} alt="" sizes="260px" />
        <Image className="stage-float f2" data-depth="1.1" src={roseTL} alt="" sizes="220px" />
        <Image className="stage-float f3" data-depth="0.35" src={ramita} alt="" sizes="90px" />
        <Image className="stage-float f4" data-depth="0.8" src={roseBR} alt="" sizes="240px" />
        <Image className="stage-float f5" data-depth="1.4" src={ramita} alt="" sizes="70px" />
        <Image className="stage-float f6" data-depth="0.5" src={ramaFloral} alt="" sizes="200px" />
      </div>

      <div className="stage-mark">
        <span className="mono">J &amp; A</span>
        <span className="mark-names">
          {couple.partnerOne}
          <br />
          &amp; {couple.partnerTwo}
        </span>
        <span className="mark-date">{date.long}</span>
      </div>

      <nav className="stage-nav" aria-label="Invitation chapters">
        <div className="progress" aria-hidden="true">
          <span className="progress-fill" />
        </div>
        <ol>
          {navSections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={active === s.id ? "is-active" : undefined}
                aria-current={active === s.id ? "true" : undefined}
                tabIndex={opened ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(`#${s.id}`);
                }}
              >
                <span className="dot" />
                <span className="lbl">{s.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
