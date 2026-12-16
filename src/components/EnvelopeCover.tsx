"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useInvite } from "./InviteProvider";

/**
 * Opening experience:
 * 1. painted envelope poster settles in with a "tap to open" cue
 * 2. tap → music starts, envelope video plays once, cover dissolves into the hero
 */
export function EnvelopeCover() {
  const { reveal, audioRef } = useInvite();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<"intro" | "ready" | "playing" | "gone">("intro");
  const opening = useRef(false);
  const entered = useRef(false);
  const reduced = useRef(false);
  const introTl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const q = gsap.utils.selector(root);
      if (reduced.current) {
        setPhase("ready");
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(q(".cover-poster"), { scale: 1.14 }, { scale: 1, duration: 1.2 })
        .from(q(".cover-hint"), { opacity: 0, y: 16, duration: 0.6 }, "-=0.8")
        .add(() => setPhase((p) => (p === "intro" ? "ready" : p)), "<");
      introTl.current = tl;
    },
    { scope: root },
  );

  const enter = useCallback(() => {
    if (entered.current) return;
    entered.current = true;
    reveal();
    const done = () => {
      setPhase("gone");
      video.current?.pause();
    };
    if (reduced.current) return done();
    gsap.to(root.current, { autoAlpha: 0, scale: 1.06, duration: 0.7, ease: "power2.inOut", onComplete: done });
  }, [reveal]);

  const open = useCallback(() => {
    if (opening.current) return;
    opening.current = true;
    window.scrollTo(0, 0);

    const audio = audioRef.current;
    if (audio) {
      audio.volume = 0.5;
      audio.muted = false;
      audio.play().catch(() => {});
    }
    // start the decorative loops behind the cover so they are already moving when it dissolves
    document.querySelectorAll<HTMLVideoElement>("video[data-deco]").forEach((v) => v.play().catch(() => {}));

    introTl.current?.progress(1); // a tap during the preloader skips straight to the envelope
    gsap.to(root.current?.querySelector(".cover-hint") ?? [], { opacity: 0, y: 10, duration: 0.5, overwrite: true });
    if (reduced.current || !video.current) return enter();

    setPhase("playing");
    const v = video.current;
    try {
      v.currentTime = 0;
    } catch {}
    v.playbackRate = 2; // play the envelope opening at double speed
    v.play().catch(() => enter());
    window.setTimeout(enter, 5000); // safety net if the video stalls
  }, [audioRef, enter]);

  // open by itself if the guest doesn't tap within a few seconds
  useEffect(() => {
    if (phase !== "ready") return;
    const t = window.setTimeout(open, 4000);
    return () => window.clearTimeout(t);
  }, [phase, open]);

  // dissolve slightly before the envelope video ends so the hero is already moving underneath
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const onTime = () => {
      if (v.duration > 0 && v.currentTime >= v.duration - 1.6) enter();
    };
    const onError = () => opening.current && enter();
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", enter);
    v.addEventListener("error", onError);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("ended", enter);
      v.removeEventListener("error", onError);
    };
  }, [enter]);

  if (phase === "gone") return null;

  return (
    <div
      ref={root}
      className={`cover${phase === "playing" ? " playing" : ""}`}
      role="button"
      tabIndex={0}
      aria-label="Open your wedding invitation"
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
    >
      <div className="cover-ambient" aria-hidden="true" />
      <div className="cover-stage">
        {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed LCP poster, must match the video frame exactly */}
        <img className="cover-poster" src="/assets/envelope-poster.jpg" alt="" aria-hidden="true" fetchPriority="high" />
        <video ref={video} muted playsInline preload="auto" poster="/assets/envelope-poster.jpg" aria-hidden="true">
          <source src="/assets/envelope.mp4" type="video/mp4" />
        </video>
        <div className="cover-hint" aria-hidden="true">
          <span className="cover-hint-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            Open Invitation
          </span>        </div>
      </div>
    </div>
  );
}
