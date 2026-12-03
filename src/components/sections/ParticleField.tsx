"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Ana sayfa kahramanı: Three.js ile çizilen parçacık alanı.
// - Parçacıklar şeklin çizgisi boyunca sabit tempoda akar (kare, elips, sonsuzluk, üçgen, altıgen, düğüm, yıldız, gül).
// - Belirli aralıklarla bir şekilden sıradakine, dağılmadan, yol üzerinde kayarak geçer.
// - İmleç parçacıkları yavaşça ve küçük bir alanda iter; hızlı hareket alanı hafifçe karıştırır.
// - Mobilde nokta sayısı düşer; hareket azaltma açıkken tek kare çizilir;
//   ekran dışındayken ya da sekme gizliyken animasyon durur.

const vertexSource = `
attribute float aSeed;
uniform float uTime, uMix, uChaos, uHover, uPointScale, uIdA, uIdB, uCalm;
uniform vec2 uExtent, uMouse, uTextHalf;
varying float vA;
varying vec3 vCol;

vec3 mod289(vec3 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}


vec3 noise3(vec3 p){
  return vec3(snoise(p), snoise(p + vec3(31.4, 7.7, 11.3)), snoise(p + vec3(5.2, 19.1, 23.9)));
}

// Düzgün çokgen ya da yıldız: n köşe, a0 ilk köşenin açısı, inner iç köşe yarıçapı (1 = düz çokgen).
// Köşeler saat yönünde sıralanır; s yol üzerindeki konumdur (0..1).
vec2 poly(float n, float s, float a0, float r, float inner){
  float cnt = inner < 0.999 ? n * 2.0 : n;
  float e = floor(s * cnt);
  float f = fract(s * cnt);
  float e2 = e + 1.0;
  float ra = (inner < 0.999 && mod(e, 2.0) > 0.5) ? inner : 1.0;
  float rb = (inner < 0.999 && mod(e2, 2.0) > 0.5) ? inner : 1.0;
  float aa = a0 - e * 6.28318 / cnt;
  float ab = a0 - e2 * 6.28318 / cnt;
  return mix(vec2(cos(aa), sin(aa)) * ra, vec2(cos(ab), sin(ab)) * rb, f) * r;
}

// Şekiller kapalı yollardır: s (0..1) yol üzerindeki konumdur. Birimler ekran yüksekliğinin yarısıdır.
vec2 shp(float id, float s){
  if (id < 0.5) return poly(4.0, s, 2.356, 1.4142, 1.0) * vec2(1.4, 0.9); // kare: sol üstten sağ üste, sağ alta, sol alta
  if (id < 1.5) {
    // Elips: saat yönünün tersi; üstte sağdan sola akar.
    float a = 2.356 + s * 6.28318;
    return vec2(cos(a) * 1.6, sin(a) * 0.9);
  }
  if (id < 2.5) {
    // Sonsuzluk işareti.
    float t = s * 6.28318;
    float den = 1.0 + sin(t) * sin(t);
    return vec2(cos(t) / den * 1.5, sin(t) * cos(t) / den * 1.95);
  }
  if (id < 3.5) return poly(3.0, s, 1.5708, 1.0, 1.0) * vec2(1.6, 1.0);        // üçgen
  if (id < 4.5) return poly(6.0, s, 2.618, 1.0, 1.0) * vec2(1.45, 0.95);       // altıgen
  if (id < 5.5) {
    // Lissajous düğümü.
    float t = s * 6.28318;
    return vec2(sin(3.0 * t + 1.5708) * 1.55, sin(2.0 * t) * 0.95);
  }
  if (id < 6.5) return poly(5.0, s, 1.5708, 1.0, 0.42) * vec2(1.2, 1.0);       // yıldız
  // Üç yapraklı gül.
  float th = s * 3.14159;
  float r = cos(3.0 * th);
  return vec2(r * cos(th) * 1.5, r * sin(th) * 1.05);
}

// Yolda tam tur süresi (saniye).
float period(float id){
  if (id < 0.5) return 16.0;
  if (id < 1.5) return 12.0;
  if (id < 2.5) return 15.0;
  if (id < 3.5) return 14.0;
  if (id < 4.5) return 16.0;
  if (id < 5.5) return 18.0;
  if (id < 6.5) return 15.0;
  return 14.0;
}

void main(){
  // Her parçacık kendi yolunda sabit tempoda akar; geçişte iki yol arasında yumuşakça kayar.
  float sA = fract(aSeed + uTime / period(uIdA));
  float sB = fract(aSeed + uTime / period(uIdB));
  float m = uMix * uMix * (3.0 - 2.0 * uMix);
  vec2 q = mix(shp(uIdA, sA), shp(uIdB, sB), m);

  // Ekran dar ise şekil küçülür; yüksekliğin %88'i kadar kullanılır.
  float k = min(1.0, uExtent.x / (uExtent.y * 1.7));
  // position: yol çevresindeki saçılma (kalınlık).
  vec3 wp = vec3(q * k * uExtent.y + position.xy * 0.035 * uExtent.y, position.z * 0.12 * uExtent.y);
  wp += noise3(wp * 1.6 + vec3(0.0, 0.0, uTime * 0.15)) * 0.012 * uExtent.y;

  // İmleç: küçük alanda yavaşça iter.
  vec2 d = wp.xy - uMouse;
  float dn = length(d) / uExtent.y;
  float inf = exp(-dn * dn * 24.0) * uHover * (1.0 - uCalm);
  wp.xy += normalize(d + vec2(0.0001)) * inf * 0.09 * uExtent.y;
  wp += noise3(wp * 1.2 + uTime * 0.35 + aSeed * 7.0) * inf * 0.07 * uExtent.y;
  wp += noise3(wp * 0.9 + uTime * 0.25 + aSeed * 3.0) * uChaos * 0.025 * uExtent.y;

  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  // Sayfanın geri kalanında (uCalm 1) noktalar daha küçük ve ince, sayıca daha azdır.
  float h = fract(aSeed * 97.13 + 0.37);
  float shown = h < 0.3 ? 1.0 : 1.0 - uCalm;
  gl_PointSize = max(mix(2.0, 1.5, uCalm), uPointScale * (0.8 + 1.0 * aSeed) / -mv.z * mix(1.0, 0.4, uCalm));

  // Yazı bloğunun arkasında opaklık 0.45'e iner; dışında daha belirgindir.
  vec2 ad = abs(wp.xy);
  float onText = (1.0 - smoothstep(uTextHalf.x * 0.9, uTextHalf.x * 1.2, ad.x))
               * (1.0 - smoothstep(uTextHalf.y * 0.9, uTextHalf.y * 1.2, ad.y));
  vA = clamp(0.85 + wp.z / uExtent.y * 1.2, 0.6, 1.0) * mix(1.0, 0.45, onText * (1.0 - uCalm)) * mix(1.0, 0.55, uCalm) * shown;
  // Soluk okyanus mavisi ile keten yeşili arasında geçiş; arada az sayıda kum beji nokta.
  float tone = clamp(position.z + 0.5 + sin(q.x * 2.5 + uTime * 0.3) * 0.15, 0.0, 1.0);
  vec3 ocean = vec3(0.20, 0.298, 0.376);
  vec3 olive = vec3(0.427, 0.486, 0.40);
  vec3 sand = vec3(0.851, 0.824, 0.773);
  vCol = mix(ocean, olive, smoothstep(0.1, 0.9, tone));
  vCol = mix(vCol, sand, step(0.93, fract(aSeed * 191.7)));
}
`;

const fragmentSource = `
precision mediump float;
varying float vA;
varying vec3 vCol;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = vA * smoothstep(0.5, 0.2, d);
  gl_FragColor = vec4(vCol * a, a);
}
`;

const TAU = Math.PI * 2;
const FOV = 40;
const CAM_Z = 4.2;
const POINT_WORLD_SIZE = 0.022;
const HOLD_SECONDS = 5;
const MORPH_SECONDS = 3;

const SHAPE_COUNT = 8; // kare, elips, sonsuzluk, üçgen, altıgen, Lissajous düğümü, yıldız, gül (shader içinde tanımlı)

type Props = { forceCalm?: boolean };

// Sayfa boyunca tek, kalıcı parçacık katmanı. Ana ekranda yoğun ve iri; aşağı kaydırınca
// (ya da ana sayfa dışındaki sayfalarda: forceCalm) daha az, daha küçük ve soluk noktalara
// yumuşakça geçer; şekil değişimi ve imleç tepkisi durur.
// Hareket azaltma açıkken tek kare çizilir ve ana ekrandan ayrılınca katman gizlenir.
export default function ParticleField({ forceCalm = false }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const forceRef = useRef(forceCalm);

  useEffect(() => {
    forceRef.current = forceCalm;
    // Hareket azaltma açıkken görünürlük bu olayla güncellenir.
    window.dispatchEvent(new Event("scroll"));
  }, [forceCalm]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small =
      window.matchMedia("(max-width: 47.99rem)").matches ||
      window.matchMedia("(pointer: coarse)").matches;
    const count = small ? 2800 : 5500;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      return; // WebGL yoksa parçacıklar gösterilmez; sayfa yine de eksiksiz çalışır.
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(canvas);

    // Her parçacığın yol üzerindeki başlangıç konumu (aSeed) ve yol çevresindeki saçılması (position).
    const seeds = new Float32Array(count);
    const spread = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      seeds[i] = Math.random();
      const g = Math.sqrt(-2 * Math.log(Math.random() + 1e-6));
      const a = TAU * Math.random();
      spread[i * 3] = g * Math.cos(a);
      spread[i * 3 + 1] = g * Math.sin(a);
      spread[i * 3 + 2] = Math.random() - 0.5;
    }
    let current = 0;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(spread, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uTime: { value: 0 },
      uMix: { value: 0 },
      uChaos: { value: 0 },
      uHover: { value: 0 },
      uPointScale: { value: 1 },
      uIdA: { value: 0 },
      uIdB: { value: 1 },
      uCalm: { value: 0 },
      uExtent: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uTextHalf: { value: new THREE.Vector2(1, 1) },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: vertexSource,
      fragmentShader: fragmentSource,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(points);
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 20);
    camera.position.set(0, 0, CAM_Z);
    const fovRad = (FOV * Math.PI) / 180;

    let width = 1;
    let height = 1;
    let halfH = 1;
    let halfW = 1;

    function resize() {
      const rect = host!.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      const aspect = width / height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      halfH = Math.tan(fovRad / 2) * CAM_Z;
      halfW = halfH * aspect;
      uniforms.uExtent.value.set(halfW * 0.88, halfH * 0.88);
      // Ortadaki yazı bloğunun yaklaşık yarı boyutu (340 x 170 piksel) dünya birimine çevrilir.
      uniforms.uTextHalf.value.set(
        Math.min(340, width * 0.46) * (2 * halfW) / width,
        170 * (2 * halfH) / height,
      );
      uniforms.uPointScale.value =
        (POINT_WORLD_SIZE * renderer.domElement.height) / (2 * Math.tan(fovRad / 2));
    }
    resize();

    const pointer = { x: -1, y: -1, inside: false, speed: 0 };
    const mouse = { x: 0, y: 0 };
    let hover = 0;
    let chaos = 0;
    let time = 0;
    let phase = 0; // 0..HOLD: bekleme; sonrası geçiş
    let lastPointer = { x: -1, y: -1 };
    let calmValue = 0;
    const calmTarget = () =>
      forceRef.current ? 1 : Math.min(1, window.scrollY / (window.innerHeight * 0.6));

    function draw() {
      uniforms.uTime.value = time;
      uniforms.uHover.value = hover;
      uniforms.uChaos.value = chaos;
      uniforms.uCalm.value = calmValue;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      renderer.render(scene, camera);
    }

    function step(dt: number) {
      time += dt;

      // Belirli düzende şekil değişimi: bekle, geçiş yap, sıradaki şekle geç.
      calmValue += (calmTarget() - calmValue) * Math.min(1, dt * 6);
      if (calmValue < 0.5) phase += dt;
      if (phase > HOLD_SECONDS) {
        const mix = Math.min(1, (phase - HOLD_SECONDS) / MORPH_SECONDS);
        uniforms.uMix.value = mix;
        if (mix >= 1) {
          current = (current + 1) % SHAPE_COUNT;
          uniforms.uIdA.value = current;
          uniforms.uIdB.value = (current + 1) % SHAPE_COUNT;
          uniforms.uMix.value = 0;
          phase = 0;
        }
      }

      // İmleç konumunu ekran düzlemindeki dünya koordinatına çevir.
      const rect = host!.getBoundingClientRect();
      const tx = ((pointer.x - rect.left) / width - 0.5) * 2 * halfW;
      const ty = (0.5 - (pointer.y - rect.top) / height) * 2 * halfH;
      if (pointer.inside) {
        mouse.x += (tx - mouse.x) * Math.min(1, dt * 5);
        mouse.y += (ty - mouse.y) * Math.min(1, dt * 5);
      }
      hover += ((pointer.inside ? 1 : 0) - hover) * Math.min(1, dt * 2);

      // İmleç hızı karışıklığı belirler; durunca sakinleşir.
      const moved = Math.hypot(pointer.x - lastPointer.x, pointer.y - lastPointer.y);
      lastPointer = { x: pointer.x, y: pointer.y };
      pointer.speed += (Math.min(1, moved / 80) - pointer.speed) * Math.min(1, dt * 3);
      chaos += (pointer.speed - chaos) * Math.min(1, dt * 1.2);
    }

    function dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    }

    if (reduceMotion) {
      // Hareket azaltma açıkken tek kare çizilir, döngü ve dinleyici yoktur.
      draw();
      const ro = new ResizeObserver(() => {
        resize();
        draw();
      });
      ro.observe(host);
      const syncVisibility = () => {
        const away = forceRef.current || window.scrollY > window.innerHeight * 0.5;
        canvas.style.opacity = away ? "0" : "1";
      };
      syncVisibility();
      window.addEventListener("scroll", syncVisibility, { passive: true });
      return () => {
        window.removeEventListener("scroll", syncVisibility);
        ro.disconnect();
        dispose();
      };
    }

    let visible = true;
    let frame = 0;
    let last = 0;

    function loop(now: number) {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      step(dt);
      draw();
      frame = requestAnimationFrame(loop);
    }
    function start() {
      if (frame || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(host);
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      dispose();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />;
}
