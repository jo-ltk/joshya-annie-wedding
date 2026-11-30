"use client";

import Lenis from "lenis";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type InviteContextValue = {
  /** true once the envelope has opened and the invitation is revealed */
  opened: boolean;
  reveal: () => void;
  audioRef: RefObject<HTMLAudioElement | null>;
  scrollTo: (target: string | number | HTMLElement) => void;
};

const InviteContext = createContext<InviteContextValue | null>(null);

export function useInvite() {
  const ctx = useContext(InviteContext);
  if (!ctx) throw new Error("useInvite must be used inside <InviteProvider>");
  return ctx;
}

/** Fire-and-forget toast — rendered by <Toast />. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>("invite:toast", { detail: message }));
}

export function InviteProvider({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in perfect sync.
  // Skipped entirely for reduced-motion users; touch devices keep native scrolling.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, autoRaf: false });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // locked behind the envelope until it opens

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock the page behind the envelope cover.
  useEffect(() => {
    const root = document.documentElement;
    if (opened) {
      root.classList.remove("is-locked");
      lenisRef.current?.start();
      // layout may have shifted while hidden behind the cover (fonts, media)
      requestAnimationFrame(() => ScrollTrigger.refresh());
    } else {
      root.classList.add("is-locked");
      window.scrollTo(0, 0);
    }
  }, [opened]);

  const reveal = useCallback(() => setOpened(true), []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
      return;
    }
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (typeof el === "number") window.scrollTo({ top: el });
    else el?.scrollIntoView({ block: "start" });
  }, []);

  const value = useMemo(
    () => ({ opened, reveal, audioRef, scrollTo }),
    [opened, reveal, scrollTo],
  );

  return <InviteContext.Provider value={value}>{children}</InviteContext.Provider>;
}
