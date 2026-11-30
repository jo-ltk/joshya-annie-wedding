"use client";

import { useEffect, useState } from "react";
import { gsap } from "@/lib/gsap";
import { toast, useInvite } from "./InviteProvider";

/** Background music + floating toggle. The audio starts from the envelope tap (a user gesture). */
export function MusicButton() {
  const { audioRef, opened } = useInvite();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const sync = () => setOn(!a.paused && !a.muted);
    a.addEventListener("play", sync);
    a.addEventListener("pause", sync);
    a.addEventListener("volumechange", sync);
    return () => {
      a.removeEventListener("play", sync);
      a.removeEventListener("pause", sync);
      a.removeEventListener("volumechange", sync);
    };
  }, [audioRef]);

  useEffect(() => {
    if (!opened || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".music-btn", { scale: 0, rotate: -90, duration: 1.2, delay: 2.6, ease: "back.out(2.2)" });
  }, [opened]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.muted = false;
      a.play().catch(() => {});
      toast("Sound on");
    } else {
      a.muted = !a.muted;
      toast(a.muted ? "Mute" : "Sound on");
    }
  };

  return (
    <>
      <audio ref={audioRef} preload="metadata" loop>
        <source src="/assets/music.mp3" type="audio/mpeg" />
      </audio>
      <button
        type="button"
        className={`music-btn${on ? " on" : ""}`}
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? "Sound on — tap to mute" : "Mute — tap for sound on"}
      >
        {on ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 10v4h3l5 4V6l-5 4H4Z" />
            <path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 10v4h3l5 4V6l-5 4H4Z" />
            <path d="m16 9 5 6M21 9l-5 6" />
          </svg>
        )}
        <span className="eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </>
  );
}
