"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import coupleImg from "@/assets/couple.webp";
import heroStill from "@/assets/hero-still.jpg";
import ramita from "@/assets/ramita.webp";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";
import { couple, date } from "@/lib/wedding";
import { DecoVideo } from "../DecoVideo";
import { useInvite } from "../InviteProvider";

export function Hero() {
  const { opened, scrollTo } = useInvite();
  const root = useRef<HTMLElement>(null);
  const bg = useRef<HTMLVideoElement>(null);
  const fg = useRef<HTMLVideoElement>(null);
  const entrance = useRef<gsap.core.Timeline | null>(null);

  // Build the entrance timeline (paused) and the scroll-away parallax once on mount.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const names = SplitText.create(q(".hero-names .nm"), { type: "words,chars", mask: "words", wordsClass: "nm-word" });

        const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
        tl.fromTo(q(".hero-layers"), { scale: 1.14 }, { scale: 1, duration: 3.2, ease: "power3.out" }, 0)
          .from(q(".hero-couple-wrap"), { autoAlpha: 0, y: 40, scale: 0.9, duration: 2.2 }, 0.25)
          .from(names.chars, { yPercent: 120, rotate: 10, duration: 1.4, stagger: 0.035 }, 0.6)
          .from(q(".hero-names .amp"), { autoAlpha: 0, scale: 0.3, rotate: -40, duration: 1.6, ease: "back.out(2)" }, 0.95)
          .from(q(".hero-invite"), { autoAlpha: 0, y: 12, filter: "blur(8px)", duration: 1.4 }, 1.25)
          .from(q(".hero-orn .ln"), { scaleX: 0, duration: 1.6, ease: "expo.inOut" }, 1.4)
          .from(q(".hero-orn i"), { scale: 0, rotate: 180, duration: 1.2, ease: "back.out(3)" }, 1.7)
          .from(q(".hd-line"), { autoAlpha: 0, y: 14, duration: 1.1, stagger: 0.1 }, 1.65)
          .from(q(".hd-sprig-wrap.l"), { autoAlpha: 0, x: 18, rotate: 30, duration: 1.6 }, 2)
          .from(q(".hd-sprig-wrap.r"), { autoAlpha: 0, x: -18, rotate: -30, duration: 1.6 }, 2)
          .from(q(".scroll-btn"), { autoAlpha: 0, scale: 0.4, y: -10, duration: 1.2, ease: "back.out(2.2)" }, 2.3);
        entrance.current = tl;

        // Scroll away (mouse/trackpad only): scrubbed transforms run on the main thread while iOS scrolls
        // on the compositor, so on touch they lag and glitch. Touch keeps pure native scrolling.
        if (window.matchMedia(MQ.fine).matches) {
          // painted layers sink slowly, the couple lags behind them, the copy lifts and fades.
          const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true } as const;
          gsap.to(q(".hero-layers"), { yPercent: 22, ease: "none", scrollTrigger: st });
          gsap.to(q(".hero-couple-wrap"), { yPercent: 70, ease: "none", scrollTrigger: st });
          gsap.to(q(".hero-text"), { yPercent: 30, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "60% top" } });

        }

        return () => {
          entrance.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  useEffect(() => {
    if (opened) entrance.current?.play();
  }, [opened]);

  // Keep the foreground branch copy frame-locked to the background video.
  useEffect(() => {
    const a = bg.current;
    const b = fg.current;
    if (!a || !b) return;
    const sync = () => {
      if (b.readyState >= 2 && Math.abs(b.currentTime - a.currentTime) > 0.12) {
        try {
          b.currentTime = a.currentTime;
        } catch {}
      }
    };
    a.addEventListener("timeupdate", sync);
    return () => a.removeEventListener("timeupdate", sync);
  }, []);

  return (
    <header ref={root} className="hero" id="top">
      <div className="hero-media">
        <div className="hero-layers">
          <Image
            className="bg"
            src={heroStill}
            alt=""
            aria-hidden="true"
            fill
            preload
            quality={80}
            sizes="(max-width: 480px) 100vw, 480px"
            placeholder="blur"
          />
          <DecoVideo ref={bg} className="hero-bg-video" src="/assets/hero.mp4" playbackRate={0.5} preload="auto" />
        </div>

        <div className="hero-couple-wrap">
          <Image
            className="hero-couple"
            src={coupleImg}
            alt="Watercolour illustration of a bride and groom standing beneath a floral arch"
            preload
            sizes="200px"
          />
        </div>

        {/* foreground copy of the hero video, clipped to the blossom branch, so leaves pass in front of the couple */}
        <div className="hero-layers hero-layers-fg" aria-hidden="true">
          <DecoVideo ref={fg} className="hero-fg" src="/assets/hero.mp4" playbackRate={0.5} />
        </div>

        <div className="hero-text">
          <h1 className="hero-names">
            <span className="nm">{couple.partnerOne}</span>
            <span className="amp">&amp;</span>
            <span className="nm">{couple.partnerTwo}</span>
          </h1>
          <p className="hero-invite">
            We invite you to
            <br />
            celebrate our wedding
          </p>
          <div className="hero-orn" aria-hidden="true">
            <span className="ln l" />
            <i />
            <span className="ln r" />
          </div>
          <div className="hd-wrap">
            <span className="hd-sprig-wrap l" aria-hidden="true">
              <Image className="hd-sprig" src={ramita} alt="" sizes="26px" />
            </span>
            <span className="hd-sprig-wrap r" aria-hidden="true">
              <Image className="hd-sprig" src={ramita} alt="" sizes="26px" />
            </span>
            <div className="hd-line hd-month">
              {date.month} {date.year}
            </div>
            <span className="hd-line hd-num">{date.day}</span>
            <div className="hd-line hd-day">{date.weekday}</div>
          </div>
        </div>
      </div>

      <a
        className="scroll-btn"
        href="#countdown"
        aria-label="Scroll down to the countdown"
        onClick={(e) => {
          e.preventDefault();
          scrollTo("#countdown");
        }}
      >
        <span>Scroll</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 7 6 6 6-6" />
          <path d="m6 13 6 6 6-6" />
        </svg>
      </a>
    </header>
  );
}
