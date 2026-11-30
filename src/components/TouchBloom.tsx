"use client";

import { useEffect, useRef } from "react";

/**
 * Romantic touch bloom: where a finger lands, a soft glow opens, a small blossom unfurls,
 * and a handful of rose petals drift slowly away, swaying as they fall, with a few golden
 * glints twinkling around them. A swipe leaves a gentle trail of petals.
 *
 * One canvas, passive listeners only, so it never blocks scrolling.
 */

const PETAL_COLOURS = ["#F4C7D0", "#EFB4C1", "#E8A0B1", "#F7D9CF", "#FBE6E4", "#DE8FA2"];
const MAX = 160;

type Kind = "petal" | "bloom" | "glow" | "glint";
type P = {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  age: number;
  life: number;
  colour: string;
  phase: number;
};

const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function TouchBloom() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // a rose petal, ~13 units tall, origin at its centre
    const petal = new Path2D("M0 -6.5C3.6 -3.6 5.2 0.6 2.7 4.6 1.4 6.6 -1.4 6.6 -2.7 4.6 -5.2 0.6 -3.6 -3.6 0 -6.5Z");
    const vein = new Path2D("M0 -4.8C0.4 -1 0.3 2 0 5");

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

    const add = (p: Omit<P, "age">) => {
      if (parts.length >= MAX) {
        const i = parts.findIndex((q) => q.kind === "petal" || q.kind === "glint");
        parts.splice(i < 0 ? 0 : i, 1);
      }
      parts.push({ ...p, age: 0 });
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const addPetal = (x: number, y: number, speed: number, delay = 0) => {
      const a = rand(0, Math.PI * 2);
      const v = rand(0.6, 1) * speed;
      add({
        kind: "petal",
        x: x + Math.cos(a) * 6,
        y: y + Math.sin(a) * 6,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - speed * 0.55, // lift up first, then float down
        rot: a + Math.PI / 2,
        vr: rand(-1.1, 1.1),
        size: rand(10, 16),
        life: rand(3.4, 4.8) + delay,
        colour: PETAL_COLOURS[(Math.random() * PETAL_COLOURS.length) | 0],
        phase: rand(0, Math.PI * 2) - delay * 10, // negative phase = not yet released
      });
    };

    const addGlint = (x: number, y: number, spread: number) => {
      add({
        kind: "glint",
        x: x + rand(-spread, spread),
        y: y + rand(-spread, spread),
        vx: rand(-8, 8),
        vy: rand(-22, -8),
        rot: rand(0, Math.PI),
        vr: rand(-0.6, 0.6),
        size: rand(2.2, 4),
        life: rand(1.4, 2.4),
        colour: "#F3D9A4",
        phase: rand(0, Math.PI * 2),
      });
    };

    const bloomAt = (x: number, y: number) => {
      add({ kind: "glow", x, y, vx: 0, vy: 0, rot: 0, vr: 0, size: 70, life: 1.6, colour: "", phase: 0 });
      add({
        kind: "bloom",
        x,
        y,
        vx: 0,
        vy: -6,
        rot: rand(0, Math.PI),
        vr: 0.35,
        size: rand(15, 19),
        life: 2.4,
        colour: PETAL_COLOURS[(Math.random() * 3) | 0],
        phase: 0,
      });
      for (let i = 0; i < 9; i++) addPetal(x, y, rand(34, 62), i * 0.04);
      for (let i = 0; i < 6; i++) addGlint(x, y, 26);
    };

    // ---- drawing -------------------------------------------------------
    const drawPetal = (size: number, colour: string, flutter: number) => {
      ctx.scale(size / 13, (size / 13) * flutter);
      ctx.fillStyle = colour;
      ctx.fill(petal);
      // soft highlight towards the tip, like light on a real petal
      ctx.save();
      ctx.translate(-0.6, -1.4);
      ctx.scale(0.55, 0.6);
      ctx.fillStyle = "rgba(255,255,255,0.38)";
      ctx.fill(petal);
      ctx.restore();
      ctx.lineWidth = 0.35;
      ctx.strokeStyle = "rgba(170,80,100,0.22)";
      ctx.stroke(vein);
    };

    const drawBloom = (p: P, t: number) => {
      const open = easeOutBack(Math.min(t / 0.45, 1)); // unfurl in the first ~1s
      const n = 6;
      for (let layer = 0; layer < 2; layer++) {
        const r = p.size * (layer ? 0.42 : 0.62) * open;
        const s = p.size * (layer ? 0.72 : 1) * open;
        for (let i = 0; i < n; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / n + layer * (Math.PI / n));
          ctx.translate(0, -r);
          drawPetal(s, layer ? "#F7D3DA" : p.colour, 1);
          ctx.restore();
        }
      }
      ctx.fillStyle = "#EBCB8B";
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.2 * open, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawGlint = (p: P) => {
      const tw = 0.55 + 0.45 * Math.sin(p.age * 9 + p.phase); // twinkle
      const s = p.size * tw;
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.moveTo(0, -s * 2);
      ctx.quadraticCurveTo(0, 0, s * 2, 0);
      ctx.quadraticCurveTo(0, 0, 0, s * 2);
      ctx.quadraticCurveTo(0, 0, -s * 2, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1 || p.y > h + 40) {
          parts.splice(i, 1);
          continue;
        }

        let alpha = 1;
        ctx.save();

        if (p.kind === "glow") {
          const e = easeOutCubic(t);
          const r = p.size * (0.35 + 0.65 * e);
          alpha = 0.5 * (1 - e);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, "rgba(255,236,232,0.95)");
          g.addColorStop(0.45, "rgba(244,190,200,0.45)");
          g.addColorStop(1, "rgba(244,190,200,0)");
          ctx.globalAlpha = alpha;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        if (p.kind === "petal") {
          if (p.phase < -0.01) {
            // staggered release: wait a moment before appearing
            p.phase += dt * 10;
            ctx.restore();
            continue;
          }
          // slow, airy fall with a side-to-side sway, like a petal on a breeze
          p.vx *= 1 - 0.9 * dt;
          p.vy = Math.min(p.vy * (1 - 0.9 * dt) + 22 * dt, 34);
          p.x += (p.vx + Math.sin(p.age * 1.7 + p.phase) * 16) * dt;
          p.y += p.vy * dt;
          p.rot += (p.vr + Math.sin(p.age * 1.3 + p.phase) * 0.6) * dt;
          alpha = t < 0.08 ? t / 0.08 : t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
        } else if (p.kind === "bloom") {
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          alpha = t < 0.15 ? t / 0.15 : 1 - Math.pow((t - 0.15) / 0.85, 1.5);
        }

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.kind === "petal") drawPetal(p.size, p.colour, 0.45 + 0.55 * Math.abs(Math.cos(p.age * 1.9 + p.phase)));
        else if (p.kind === "bloom") drawBloom(p, t);
        else drawGlint(p);
        ctx.restore();
      }

      raf = parts.length ? requestAnimationFrame(tick) : 0;
      if (!raf) ctx.clearRect(0, 0, w, h);
    };

    // ---- input ---------------------------------------------------------
    let lx = 0;
    let ly = 0;
    let down = false;
    let lastBloom = 0;

    const onDown = (e: PointerEvent) => {
      down = true;
      lx = e.clientX;
      ly = e.clientY;
      const now = performance.now();
      if (now - lastBloom < 180) return; // rapid taps: don't pile up
      lastBloom = now;
      bloomAt(e.clientX, e.clientY);
    };

    const onMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - lx, e.clientY - ly);
      if (e.pointerType === "mouse" && !down) {
        // desktop hover: just an occasional golden glint
        if (dist > 70) {
          lx = e.clientX;
          ly = e.clientY;
          addGlint(lx, ly, 4);
        }
        return;
      }
      if (!down) return;
      if (dist > 38) {
        lx = e.clientX;
        ly = e.clientY;
        addPetal(lx, ly, rand(14, 24));
        if (Math.random() < 0.6) addGlint(lx, ly, 10);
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
