"use client";

import Image from "next/image";
import { useRef, type MouseEvent } from "react";
import arch from "@/assets/arco-mediterraneo.webp";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";
import { buildIcs, couple, date, googleCalendarUrl } from "@/lib/wedding";
import { CalendarIcon } from "../icons";
import { toast } from "../InviteProvider";
import { Parallax } from "../motion/Parallax";
import { petalBurst } from "../Petals";

function saveTheDate(e: MouseEvent<HTMLButtonElement>) {
  petalBurst(e.currentTarget);
  // In-app browsers (WhatsApp, Instagram) often block this download, so the Google Calendar link sits underneath.
  const blob = new Blob([buildIcs()], { type: "text/calendar" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Joshya-Annie-Wedding-2027-01-20.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("Opening calendar file…");
}

export function Finale() {
  const card = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(card);
        const names = SplitText.create(q(".names .nm"), { type: "words,chars", mask: "words", wordsClass: "nm-word" });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: card.current, start: "top 80%", toggleActions: "play none none none" },
          defaults: { ease: "expo.out" },
          // drop the clipping word masks once the names are in, so the script's tails are never cut
          onComplete: () => names.revert(),
        });
        tl.from(card.current, { autoAlpha: 0, y: 70, scale: 0.92, duration: 1.8 })
          .from(q(".eyebrow"), { autoAlpha: 0, letterSpacing: "0.9em", duration: 1.6 }, 0.3)
          .from(names.chars, { yPercent: 120, duration: 1.2, stagger: 0.03 }, 0.45)
          .from(q(".names .amp"), { autoAlpha: 0, scale: 0.3, rotate: -40, duration: 1.4, ease: "back.out(2)" }, 0.8)
          .from(q(".date, .line"), { autoAlpha: 0, y: 14, filter: "blur(6px)", duration: 1.2, stagger: 0.12 }, 1)
          .from(q(".btn-save, .gcal-link"), { autoAlpha: 0, y: 18, duration: 1.1, stagger: 0.12 }, 1.25);
      });
      return () => mm.revert();
    },
    { scope: card },
  );

  return (
    <section id="with-love" className="finale" aria-labelledby="finale-title">
      <div className="finale-art">
        <Parallax className="finale-bg" speed={8} scaleFrom={1.12}>
          <Image
            src={arch}
            alt="Painted garden archway with stone pillars and pink and white flowers"
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            quality={80}
          />
        </Parallax>
        <div ref={card} className="finale-card">
          <span className="twinkle" aria-hidden="true" />
          <span className="twinkle" aria-hidden="true" />
          <span className="twinkle" aria-hidden="true" />
          <span className="twinkle" aria-hidden="true" />
          <p className="eyebrow">With Love</p>
          <h2 id="finale-title" className="names">
            <span className="nm">{couple.partnerOne}</span>
            <span className="amp">&amp;</span>
            <span className="nm">{couple.partnerTwo}</span>
          </h2>
          <div className="date">{date.long}</div>
          <p className="line">We can&rsquo;t wait to celebrate with you.</p>
          <button type="button" className="btn-save" onClick={saveTheDate}>
            <CalendarIcon />
            Save the Date
          </button>
          <br />
          <a className="gcal-link" target="_blank" rel="noopener noreferrer" href={googleCalendarUrl}>
            Add to Google Calendar
          </a>
        </div>
      </div>
    </section>
  );
}
