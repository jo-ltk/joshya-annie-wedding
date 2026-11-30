"use client";

import { useEffect, useRef } from "react";

/**
 * Touch / click blossom — calm and slow:
 * 1. a small pastel flower softly opens where you touch (~1.4s)
 * 2. it rests a moment
 * 3. its petals let go one by one and float down slowly, swaying, like the petals falling from the top
 * A swipe (or mouse drag) simply lets a few loose petals go along the path.
 * One canvas, passive listeners only, so scrolling is never affected.
 */

// pastel tones from the site palette: rose, blush, peach, cream, sky, sage
const COLOURS = ["#F2C4CC", "#EBB3BE", "#F4CDD6", "#F6DCCB", "#E9C6A5", "#FFF6EE", "#D4E3EE", "#DCE4CC"];

const OPEN = 1.4; // seconds for the flower to open
const REST = 0.7; // seconds it stays open before the petals let go
const GAP = 0.3; // seconds between each petal letting go
const N = 5; // petals per flower

type Petal = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  age: number;
  life: number;
  size: number;
  colour: string;
  phase: number;
};
type Flower = { x: number; y: number; age: number; size: number; colour: string; spin: number; released: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function TouchBloom() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // same petal shape as the falling petals (10 x 13 box)
    const shape = new Path2D("M5 0C8.5 3 10 7 7.6 11 6.3 13 3.7 13 2.4 11 0 7 1.5 3 5 0Z");
    const vein = new Path2D("M5 1.5V11");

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

    const flowers: Flower[] = [];
    const petals: Petal[] = [];
    let raf = 0;
    let last = 0;

    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    // draw one petal with its base at the origin, pointing up
    const drawPetal = (size: number, colour: string, squash = 1) => {
      const s = size / 13;
      ctx.scale(s, s * squash);
      ctx.translate(-5, -13);
      ctx.fillStyle = colour;
      ctx.fill(shape);
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = "rgba(185,106,74,.22)";
      ctx.stroke(vein);
    };

    const looseP = (x: number, y: number, size: number, colour: string, rot: number, push = 0) => {
      if (petals.length > 80) petals.shift();
      petals.push({
        x,
        y,
        vx: Math.sin(rot) * push,
        vy: -Math.cos(rot) * push * 0.4,
        rot,
        vr: rand(-0.5, 0.5),
        age: 0,
        life: rand(5, 6.5),
        size,
        colour,
        phase: rand(0, Math.PI * 2),
      });
      wake();
    };

    const bloom = (x: number, y: number) => {
      if (flowers.length > 6) flowers.shift();
      flowers.push({
        x,
        y,
        age: 0,
        size: rand(17, 21),
        colour: COLOURS[(Math.random() * 5) | 0], // pinks / peach for the flower itself
        spin: rand(0, Math.PI * 2),
        released: 0,
      });
      wake();
    };

    const tick = (now: number) => {
      // rAF's timestamp can be slightly earlier than performance.now() on the first frame
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // flowers: open, rest, then release petals one by one
      for (let i = flowers.length - 1; i >= 0; i--) {
        const f = flowers[i];
        f.age += dt;
        f.spin += 0.12 * dt; // barely turning
        const open = easeOut(Math.min(f.age / OPEN, 1));

        const due = Math.floor((f.age - OPEN - REST) / GAP) + 1;
        while (f.released < N && f.released < due) {
          const a = f.spin + (f.released * Math.PI * 2) / N;
          const r = f.size * 0.25;
          looseP(f.x + Math.sin(a) * r, f.y - Math.cos(a) * r, f.size, f.colour, a, 6);
          f.released++;
        }
        if (f.released >= N) {
          flowers.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.globalAlpha = 0.95 * Math.min(f.age / 0.3, 1);
        for (let k = f.released; k < N; k++) {
          ctx.save();
          ctx.rotate(f.spin + (k * Math.PI * 2) / N);
          ctx.scale(open, open);
          drawPetal(f.size, f.colour);
          ctx.restore();
        }
        // soft golden centre
        ctx.fillStyle = "#EBCB8B";
        ctx.beginPath();
        ctx.arc(0, 0, f.size * 0.16 * open, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // loose petals: slow, airy fall with a gentle sway
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1 || p.y > h + 30) {
          petals.splice(i, 1);
          continue;
        }
        p.vx *= 1 - 0.8 * dt;
        p.vy = Math.min(p.vy + 9 * dt, 22); // very slow fall, max ~22px per second
        const sway = Math.sin(p.age * 1.1 + p.phase);
        p.x += (p.vx + sway * 10) * dt;
        p.y += p.vy * dt;
        p.rot += (p.vr + sway * 0.25) * dt;

        ctx.save();
        ctx.globalAlpha = 0.95 * (t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        drawPetal(p.size, p.colour, 0.7 + 0.3 * Math.abs(Math.cos(p.age * 1.2 + p.phase)));
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      raf = flowers.length || petals.length ? requestAnimationFrame(tick) : 0;
    };

    // ---- input ----
    let lx = 0;
    let ly = 0;
    let down = false;
    let lastBloom = 0;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true;
      lx = e.clientX;
      ly = e.clientY;
      const now = performance.now();
      if (now - lastBloom < 350) return;
      lastBloom = now;
      bloom(lx, ly);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      if (Math.hypot(e.clientX - lx, e.clientY - ly) > 60) {
        lx = e.clientX;
        ly = e.clientY;
        looseP(lx, ly, rand(15, 19), COLOURS[(Math.random() * COLOURS.length) | 0], rand(-0.8, 0.8));
      }
    };
    const onUp = () => {
      down = false;
    };

    const opts = { passive: true, capture: true } as const;
    window.addEventListener("pointerdown", onDown, opts);
    window.addEventListener("pointermove", onMove, opts);
    window.addEventListener("pointerup", onUp, opts);
    window.addEventListener("pointercancel", onUp, opts);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown, opts);
      window.removeEventListener("pointermove", onMove, opts);
      window.removeEventListener("pointerup", onUp, opts);
      window.removeEventListener("pointercancel", onUp, opts);
    };
  }, []);

  return <canvas ref={ref} className="touch-bloom" aria-hidden="true" />;
}
