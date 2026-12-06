"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Props = { src: string; alt: string; className?: string };

// Parçacıklar ince noktalar olarak çizilir (boyut ton ile artar).
const WASH = 0.5; // ton katmanının en koyu yerdeki opaklığı
const SIZES = 7;
const SPRING = 0.085;
const DAMPING = 0.74;
const PUSH = 7.5;
// Giriş: parçacıklar yüzün ortasından dışa doğru, yerlerinde küçükten tam boyuta büyür.
const GROW = 0.45;
const SPREAD = 0.75;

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
    let introEnd = 0;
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
    // Noktaların altındaki yumuşak ton katmanı: büyük boyutta da yüzün hacmini taşır.
    let wash: HTMLCanvasElement | null = null;
    let washRect = [0, 0, 0, 0];
    let n = 0;
    let hx = new Float32Array(0), hy = hx, x = hx, y = hx, vx = hx, vy = hx, blue = hx, delay = hx;
    let size = new Uint8Array(0);
    const pointer = { x: 0, y: 0, active: false };

    const buildAtlas = (cell: number) => {
      const css = getComputedStyle(canvas);
      const ink = css.getPropertyValue("--ink").trim() || "black";
      const brand = css.getPropertyValue("--brand").trim() || "blue";
      const minR = cell * 0.3;
      const maxR = cell * 0.72;
      slot = Math.ceil(maxR * 2 * dpr + 3);
      atlas = document.createElement("canvas");
      atlas.width = slot;
      atlas.height = slot * SIZES * 2;
      const a = atlas.getContext("2d");
      if (!a) return;
      for (let c = 0; c < 2; c++) {
        a.fillStyle = c ? brand : ink;
        for (let s = 0; s < SIZES; s++) {
          const r = (minR + (s / (SIZES - 1)) * (maxR - minR)) * dpr;
          a.beginPath();
          a.arc(slot / 2, (c * SIZES + s) * slot + slot / 2, r, 0, Math.PI * 2);
          a.fill();
        }
      }
    };

    const draw = (t: number, count = n, g: CanvasRenderingContext2D = ctx) => {
      if (!atlas) return;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      if (wash) {
        g.globalAlpha = t < introEnd ? Math.max(0, Math.min(1, (t - 0.15) / 0.9)) : 1;
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = "high";
        g.drawImage(wash, washRect[0] * dpr, washRect[1] * dpr, washRect[2] * dpr, washRect[3] * dpr);
        g.globalAlpha = 1;
      }
      const half = slot / 2;
      for (let i = 0; i < count; i++) {
        let sz = size[i];
        if (t < introEnd) {
          const p = (t - delay[i]) / GROW;
          if (p <= 0) continue;
          if (p < 1) sz = (sz * p + 0.5) | 0;
        }
        const row = (blue[i] > 0.35 ? SIZES : 0) + sz;
        g.drawImage(atlas, 0, row * slot, slot, slot, (x[i] * dpr - half + 0.5) | 0, (y[i] * dpr - half + 0.5) | 0, slot, slot);
      }
    };

    const build = () => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H || !img.naturalWidth) return;
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const cell = Math.max(1.5, W / 420) * (lowPower ? 1.5 : 1);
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
      // Kaynağı kademeli küçült (örtüşme olmasın), sonra hücre başına bir ton değeri al.
      let src: CanvasImageSource = img;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      while (sw / 2 >= cols * 1.5) {
        sw = Math.round(sw / 2);
        sh = Math.round(sh / 2);
        const step = document.createElement("canvas");
        step.width = sw;
        step.height = sh;
        const sctx = step.getContext("2d");
        if (!sctx) return;
        sctx.imageSmoothingQuality = "high";
        sctx.drawImage(src, 0, 0, sw, sh);
        src = step;
      }
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx || !cols || !rows) return;
      octx.imageSmoothingQuality = "high";
      octx.drawImage(src, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      // Ton katmanı: tonu mürekkep renginde alfa maskesine çevir, daha küçük ölçüye indirip (yumuşatıp) sakla.
      {
        const mask = document.createElement("canvas");
        mask.width = cols;
        mask.height = rows;
        const mctx = mask.getContext("2d");
        const ink = getComputedStyle(canvas).getPropertyValue("--ink").trim() || "black";
        if (mctx) {
          const md = mctx.createImageData(cols, rows);
          for (let k = 0; k < cols * rows; k++) {
            const lum = (0.299 * data[k * 4] + 0.587 * data[k * 4 + 1] + 0.114 * data[k * 4 + 2]) / 255;
            md.data[k * 4 + 3] = Math.min(255, (1 - lum) ** 0.9 * (data[k * 4 + 3] / 255) * WASH * 255);
          }
          mctx.putImageData(md, 0, 0);
          mctx.globalCompositeOperation = "source-in";
          mctx.fillStyle = ink;
          mctx.fillRect(0, 0, cols, rows);
          const wc = Math.max(8, Math.round(cols / 3));
          const wr = Math.max(8, Math.round(rows / 3));
          wash = document.createElement("canvas");
          wash.width = wc;
          wash.height = wr;
          const wctx = wash.getContext("2d");
          if (wctx) {
            wctx.imageSmoothingQuality = "high";
            wctx.drawImage(mask, 0, 0, wc, wr);
          } else wash = null;
          washRect = [ox, oy, dw, dh];
        }
      }

      // Floyd-Steinberg hata yayılımı: ton -> nokta yerleşimi (yüz çizgileri gürültüsüz okunur).
      const err = new Float32Array(cols * rows);
      const alphaOf = (k: number) => data[k * 4 + 3] / 255;
      for (let k = 0; k < cols * rows; k++) {
        const lum = (0.299 * data[k * 4] + 0.587 * data[k * 4 + 1] + 0.114 * data[k * 4 + 2]) / 255;
        err[k] = (1 - lum) * alphaOf(k);
      }
      const tones = Float32Array.from(err);
      const keep: number[] = [];
      for (let r = 0; r < rows; r++) {
        const dir = r % 2 === 0 ? 1 : -1;
        for (let q = 0; q < cols; q++) {
          const c = dir === 1 ? q : cols - 1 - q;
          const k = r * cols + c;
          if (alphaOf(k) < 0.05) continue;
          const v = err[k];
          const on = v > 0.5;
          if (on) keep.push(c, r, tones[k]);
          const e = v - (on ? 1 : 0);
          const c2 = c + dir;
          if (c2 >= 0 && c2 < cols) err[k + dir] += (e * 7) / 16;
          if (r + 1 < rows) {
            if (c - dir >= 0 && c - dir < cols) err[k + cols - dir] += (e * 3) / 16;
            err[k + cols] += (e * 5) / 16;
            if (c2 >= 0 && c2 < cols) err[k + cols + dir] += e / 16;
          }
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
      const cap = lowPower ? 22000 : W < 420 ? 28000 : 44000;
      n = Math.min(total, cap);
      hx = new Float32Array(n); hy = new Float32Array(n);
      x = new Float32Array(n); y = new Float32Array(n);
      vx = new Float32Array(n); vy = new Float32Array(n);
      blue = new Float32Array(n); delay = new Float32Array(n);
      size = new Uint8Array(n);
      const intro = firstBuild && !reduce;
      const cx = ox + dw * 0.494;
      const cy = oy + dh * 0.46;
      const reach = dh * 0.5;
      for (let i = 0; i < n; i++) {
        const tone = keep[i * 3 + 2];
        hx[i] = ox + (keep[i * 3] + 0.5 + (rand() - 0.5) * 0.4) * cell;
        hy[i] = oy + (keep[i * 3 + 1] + 0.5 + (rand() - 0.5) * 0.4) * cell;
        size[i] = Math.min(SIZES - 1, Math.max(0, Math.round(tone * (SIZES - 1) + (rand() - 0.5))));
        x[i] = hx[i];
        y[i] = hy[i];
        if (intro) {
          const d = Math.hypot(hx[i] - cx, (hy[i] - cy) * 0.9) / reach;
          delay[i] = Math.min(1, d) * SPREAD + rand() * 0.05;
        }
      }
      introEnd = intro ? SPREAD + 0.05 + GROW : 0;

      // İlk kare denetimi: tam çizim pahalıysa düşük güç moduna geç.
      // Ölçüm ekran dışı tuvalde yapılır; karar görünür çizimden önce, tek seferde verilir.
      if (firstBuild && !lowPower) {
        const trial = document.createElement("canvas");
        trial.width = canvas.width;
        trial.height = canvas.height;
        const tctx = trial.getContext("2d");
        if (tctx) {
          const saved = introEnd;
          introEnd = 0;
          draw(0, Math.min(n, 4000), tctx);
          const s = performance.now();
          draw(0, n, tctx);
          introEnd = saved;
          if (performance.now() - s > 9) {
            lowPower = true;
            build();
            return;
          }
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
      let moving = t < introEnd;
      for (let i = 0; i < ne; i++) {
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
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerout", onLeave);
    };
  }, [src, reduce]);

  return <canvas ref={ref} role="img" aria-label={alt} className={className} />;
}
