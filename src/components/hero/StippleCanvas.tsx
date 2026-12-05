"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Props = { src: string; alt: string; className?: string };

// Parçacıklar kod karakteri olarak çizilir (dekoratif glif atlası).
const GLYPHS = "01{}[]<>/=+*;:#%&|~^$";
const SIZES = 7;
const SPRING = 0.085;
const DAMPING = 0.74;
const PUSH = 7.5;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ton haritasından örneklenen karakterlerle çizilen, fareyle dağılan portre. */
export function StippleCanvas({ src, alt, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rand = rng(7);
    const img = new Image();
    img.decoding = "async";
    img.src = src;

    let disposed = false;
    let ready = false;
    let loaded = false;
    let firstBuild = true;
    let lowPower = false;
    let visible = true;
    let raf = 0;
    let last = 0;
    let t0 = 0;
    let dpr = 1;
    let slot = 0;
    let quality = 1; // çizilen/hesaplanan parçacık oranı (kare süresine göre kendiliğinden ayarlanır)
    let ema = 0;
    let frames = 0;
    let radius = 80;
    let atlas: HTMLCanvasElement | null = null;
    let n = 0;
    let hx = new Float32Array(0), hy = hx, x = hx, y = hx, vx = hx, vy = hx, blue = hx, delay = hx;
    let glyph = new Uint8Array(0), size = glyph;
    const pointer = { x: 0, y: 0, active: false };

    const buildAtlas = (cell: number) => {
      const css = getComputedStyle(canvas);
      const ink = css.getPropertyValue("--ink").trim() || "black";
      const brand = css.getPropertyValue("--brand").trim() || "blue";
      const mono = getComputedStyle(document.documentElement).getPropertyValue("--f-mono").trim() || "monospace";
      const minFont = cell * 0.9;
      const maxFont = cell * 2.6;
      slot = Math.ceil(maxFont * dpr * 1.25);
      atlas = document.createElement("canvas");
      atlas.width = slot * GLYPHS.length;
      atlas.height = slot * SIZES * 2;
      const a = atlas.getContext("2d");
      if (!a) return;
      a.textAlign = "center";
      a.textBaseline = "middle";
      for (let c = 0; c < 2; c++) {
        a.fillStyle = c ? brand : ink;
        for (let s = 0; s < SIZES; s++) {
          a.font = `600 ${(minFont + (s / (SIZES - 1)) * (maxFont - minFont)) * dpr}px ${mono}`;
          for (let g = 0; g < GLYPHS.length; g++) {
            a.fillText(GLYPHS[g], g * slot + slot / 2, (c * SIZES + s) * slot + slot / 2);
          }
        }
      }
    };

    const draw = (t: number, count = n) => {
      if (!atlas) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const half = slot / 2;
      for (let i = 0; i < count; i++) {
        if (t < delay[i]) continue;
        const row = (blue[i] > 0.35 ? SIZES : 0) + size[i];
        ctx.drawImage(atlas, glyph[i] * slot, row * slot, slot, slot, (x[i] * dpr - half + 0.5) | 0, (y[i] * dpr - half + 0.5) | 0, slot, slot);
      }
    };

    const build = () => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H || !img.naturalWidth) return;
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const cell = (W < 420 ? 4 : 3) + (lowPower ? 1 : 0);
      radius = Math.max(48, W * 0.22);
      buildAtlas(cell);

      // Görseli "contain" ile alta hizala, hücre başına bir örnek al.
      const scale = Math.min(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const ox = (W - dw) / 2;
      const oy = H - dh;
      const cols = Math.floor(dw / cell);
      const rows = Math.floor(dh / cell);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx || !cols || !rows) return;
      octx.drawImage(img, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      const keep: number[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = (r * cols + c) * 4;
          const alpha = data[k + 3] / 255;
          if (alpha < 0.05) continue;
          const lum = (0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2]) / 255;
          const tone = (1 - lum) * alpha;
          if (rand() > Math.min(1, 0.1 + tone * 1.1) * alpha) continue;
          keep.push(c, r, tone);
        }
      }

      // Rastgele karıştır: ilk k parçacık her zaman portrenin düzgün bir örneğidir; üst sınırı aşanlar atılır.
      const total = keep.length / 3;
      for (let i = total - 1; i > 0; i--) {
        const j = (rand() * (i + 1)) | 0;
        for (let k = 0; k < 3; k++) {
          const tmp = keep[i * 3 + k];
          keep[i * 3 + k] = keep[j * 3 + k];
          keep[j * 3 + k] = tmp;
        }
      }
      const cap = lowPower ? 3600 : W < 420 ? 4200 : 7500;
      n = Math.min(total, cap);
      hx = new Float32Array(n); hy = new Float32Array(n);
      x = new Float32Array(n); y = new Float32Array(n);
      vx = new Float32Array(n); vy = new Float32Array(n);
      blue = new Float32Array(n); delay = new Float32Array(n);
      glyph = new Uint8Array(n); size = new Uint8Array(n);
      const intro = firstBuild && !reduce;
      for (let i = 0; i < n; i++) {
        const tone = keep[i * 3 + 2];
        hx[i] = ox + (keep[i * 3] + 0.5 + (rand() - 0.5) * 0.6) * cell;
        hy[i] = oy + (keep[i * 3 + 1] + 0.5 + (rand() - 0.5) * 0.6) * cell;
        glyph[i] = (rand() * GLYPHS.length) | 0;
        size[i] = Math.min(SIZES - 1, Math.max(0, Math.round(tone * (SIZES - 1) + (rand() - 0.5) * 1.5)));
        if (intro) {
          const ang = rand() * Math.PI * 2;
          const dist = 40 + rand() * 220;
          x[i] = hx[i] + Math.cos(ang) * dist;
          y[i] = hy[i] + Math.sin(ang) * dist;
          delay[i] = (hy[i] / H) * 0.9 + rand() * 0.9;
        } else {
          x[i] = hx[i];
          y[i] = hy[i];
        }
      }

      // İlk kare denetimi: tam çizim pahalıysa düşük güç moduna geç.
      if (firstBuild && !lowPower) {
        const s = performance.now();
        draw(Infinity);
        if (performance.now() - s > 9) {
          lowPower = true;
          build();
          return;
        }
      }
      firstBuild = false;
      t0 = performance.now();
      ready = true;
      if (reduce) draw(Infinity);
      else schedule();
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(3, (now - last) / 16.667) || 1;
      last = now;
      const t = (now - t0) / 1000;
      const start = performance.now();
      const damp = Math.pow(DAMPING, dt);
      const { x: px, y: py, active } = pointer;
      const r2 = radius * radius;
      const ne = Math.max(1, (n * quality) | 0);
      let moving = false;
      for (let i = 0; i < ne; i++) {
        if (t < delay[i]) {
          moving = true;
          continue;
        }
        let ax = (hx[i] - x[i]) * SPRING;
        let ay = (hy[i] - y[i]) * SPRING;
        if (active) {
          const dx = x[i] - px;
          const dy = y[i] - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = 1 - d / radius;
            ax += (dx / d) * f * f * PUSH;
            ay += (dy / d) * f * f * PUSH;
            if (blue[i] < 0.2) glyph[i] = (rand() * GLYPHS.length) | 0;
            blue[i] = 1;
          }
        }
        vx[i] = (vx[i] + ax * dt) * damp;
        vy[i] = (vy[i] + ay * dt) * damp;
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        if (blue[i] > 0) blue[i] = Math.max(0, blue[i] - 0.012 * dt);
        if (!moving && (blue[i] > 0 || Math.abs(vx[i]) + Math.abs(vy[i]) > 0.02 || Math.abs(hx[i] - x[i]) + Math.abs(hy[i] - y[i]) > 0.3)) moving = true;
      }
      draw(t, ne);
      const cost = performance.now() - start;
      if (cost > 14) radius = Math.max(40, radius * 0.92);
      // Kare bütçesi: ağırsa parçacık sayısını düşür, rahatsa yavaşça geri artır.
      ema = ema ? ema * 0.9 + cost * 0.1 : cost;
      if (cost > 16) {
        quality = Math.max(0.35, quality * 0.85);
        frames = 0;
      } else if (++frames > 90 && ema < 4 && quality < 1) {
        quality = Math.min(1, quality * 1.1);
        frames = 0;
      }
      if (moving) schedule();
    };

    function schedule() {
      if (raf || !visible || !ready || reduce) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    const onPointer = (e: PointerEvent) => {
      if (!ready) return;
      const rect = canvas.getBoundingClientRect();
      const k = canvas.clientWidth / (rect.width || 1);
      pointer.x = (e.clientX - rect.left) * k;
      pointer.y = (e.clientY - rect.top) * k;
      const pad = radius;
      pointer.active =
        pointer.x > -pad && pointer.y > -pad && pointer.x < canvas.clientWidth + pad && pointer.y < canvas.clientHeight + pad;
      if (pointer.active) schedule();
    };
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) pointer.active = false;
    };

    // Boşta: birkaç karakteri ara ara değiştir.
    const flicker = window.setInterval(() => {
      if (!ready || !visible || reduce || !n || document.hidden) return;
      for (let j = 0; j < 6; j++) glyph[(rand() * n) | 0] = (rand() * GLYPHS.length) | 0;
      if (!raf) draw(Infinity, Math.max(1, (n * quality) | 0));
    }, 500);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else schedule();
    });
    io.observe(canvas);

    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      if (!loaded) return;
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(build);
    });
    ro.observe(canvas);

    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerout", onLeave);
    }

    Promise.all([img.decode(), document.fonts.ready])
      .then(() => {
        if (disposed) return;
        loaded = true;
        build();
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      window.clearInterval(flicker);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerout", onLeave);
    };
  }, [src, reduce]);

  return <canvas ref={ref} role="img" aria-label={alt} className={className} />;
}
