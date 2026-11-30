"use client";

import { useEffect, useRef } from "react";

const COLOURS = ["#F2C4CC", "#EBB3BE", "#E7A1B0", "#F6DCCB", "#FFF6EE", "#E9C6A5", "#D98A9A"];
const MAX_PARTICLES = 140;

type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  life: number;
  max: number;
  colour: string;
  flower: boolean;
  spin: number; // phase for the 3D "flutter" squash
};

/**
 * Touch / pointer sparkle: petals and tiny blossoms spray out from wherever a finger
 * (or cursor) lands or swipes, then flutter down and fade. One canvas, no DOM churn,
 * passive listeners only — it never blocks or slows scrolling.
 */
export function TouchBloom() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const petal = new Path2D("M0 -6.5C3.5 -3.5 5 0.5 2.6 4.5 1.3 6.5 -1.3 6.5 -2.6 4.5 -5 0.5 -3.5 -3.5 0 -6.5Z");
    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    const parts: P[] = [];
    let raf = 0;
    let last = 0;

    const spawn = (x: number, y: number, count: number, power: number) => {
      for (let i = 0; i < count; i++) {
        if (parts.length >= MAX_PARTICLES) parts.shift();
        const a = Math.random() * Math.PI * 2;
        const v = (0.8 + Math.random()) * power;
        parts.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - power * 0.6, // slight upward kick so it "pops"
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 7,
          size: 5 + Math.random() * 6,
          life: 0,
          max: 1.1 + Math.random() * 0.9,
          colour: COLOURS[(Math.random() * COLOURS.length) | 0],
          flower: Math.random() < 0.18,
          spin: Math.random() * Math.PI * 2,
        });
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const drawFlower = (p: P) => {
      ctx.fillStyle = p.colour;
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        ctx.translate(0, -p.size * 0.55);
        ctx.scale(p.size / 9, p.size / 9);
        ctx.fill(petal);
        ctx.restore();
      }
      ctx.fillStyle = "#E9C6A5";
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.22, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life += dt;
        if (p.life >= p.max || p.y > h + 30) {
          parts.splice(i, 1);
          continue;
        }
        p.vx *= 1 - 2.2 * dt; // air drag
        p.vy = p.vy * (1 - 1.6 * dt) + 120 * dt; // gentle gravity -> drifting fall
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        p.rot += p.vr * dt;
        p.spin += 6 * dt;
        const t = p.life / p.max;
        ctx.globalAlpha = t < 0.15 ? t / 0.15 : 1 - Math.pow((t - 0.15) / 0.85, 2);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.flower) {
          drawFlower(p);
        } else {
          ctx.scale(p.size / 9, (p.size / 9) * (0.55 + 0.45 * Math.abs(Math.cos(p.spin)))); // flutter
          ctx.fillStyle = p.colour;
          ctx.fill(petal);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      raf = parts.length ? requestAnimationFrame(tick) : 0;
      if (!raf) ctx.clearRect(0, 0, w, h);
    };

    // tap: a proper burst. swipe: a lighter trail spawned along the path.
    let lx = 0;
    let ly = 0;
    let down = false;
    const onDown = (e: PointerEvent) => {
      down = true;
      lx = e.clientX;
      ly = e.clientY;
      spawn(e.clientX, e.clientY, 14, 2.6);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.buttons === 0 && !down) {
        // desktop hover: a very light trail
        if (Math.hypot(e.clientX - lx, e.clientY - ly) > 46) {
          lx = e.clientX;
          ly = e.clientY;
          spawn(lx, ly, 1, 1.2);
        }
        return;
      }
      if (!down && e.pointerType === "mouse") return;
      if (Math.hypot(e.clientX - lx, e.clientY - ly) > 22) {
        lx = e.clientX;
        ly = e.clientY;
        spawn(lx, ly, 2, 1.6);
      }
    };
    const onUp = () => {
      down = false;
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return <canvas ref={ref} className="touch-bloom" aria-hidden="true" />;
}
