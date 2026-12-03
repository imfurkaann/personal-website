"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Ana sayfa kahramanı: Three.js ile çizilen parçacık alanı.
// - Parçacıklar belirli aralıklarla sırayla şekil değiştirir (halka, sonsuzluk, eğik levha, yörünge).
// - Şekiller sabit tempoda döner (sağdan sola).
// - İmleç parçacıkları yavaşça ve küçük bir alanda iter; hızlı hareket alanı hafifçe karıştırır.
// - Mobilde nokta sayısı düşer; hareket azaltma açıkken tek kare çizilir;
//   ekran dışındayken ya da sekme gizliyken animasyon durur.

const vertexSource = `
attribute vec3 aTarget;
attribute float aSeed;
uniform float uTime, uMix, uChaos, uHover, uPointScale;
uniform vec2 uExtent, uMouse;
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

void main(){
  // Aşamalı geçiş: her parçacık kendi gecikmesiyle hedef şekle gider.
  float m = clamp((uMix - aSeed * 0.3) / 0.7, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec3 base = mix(position, aTarget, m);
  // Geçiş sırasında parçacıklar kısa süre dağılır.
  base += noise3(position * 2.0 + aSeed * 10.0 + uTime * 0.3) * sin(m * 3.14159) * 0.3;
  // Durgun haldeki yavaş süzülme.
  base += noise3(base * 1.6 + vec3(0.0, 0.0, uTime * 0.18)) * 0.03;

  // Şekil sabit tempoda kendi ekseninde döner: ön yüzü sağdan sola geçer (yaklaşık 22 sn'de bir tur).
  float yaw = -uTime * 0.285;
  float cy = cos(yaw), sy = sin(yaw);
  base = vec3(cy * base.x + sy * base.z, base.y, -sy * base.x + cy * base.z);
  // Hafif sabit eğim derinliği daha iyi gösterir.
  float cp = cos(0.14), sp = sin(0.14);
  base = vec3(base.x, cp * base.y - sp * base.z, sp * base.y + cp * base.z);

  vec3 wp = vec3(base.x * uExtent.x, base.y * uExtent.y, base.z * uExtent.y * 0.9);

  // İmleç: iter ve çevresinde karışıklık yaratır.
  vec2 d = wp.xy - uMouse;
  float dn = length(d) / uExtent.y;
  float inf = exp(-dn * dn * 24.0) * uHover;
  wp.xy += normalize(d + vec2(0.0001)) * inf * 0.09 * uExtent.y;
  wp += noise3(wp * 1.2 + uTime * 0.35 + aSeed * 7.0) * inf * 0.07 * uExtent.y;
  // Hızlı imleç hareketi tüm alanı hafifçe karıştırır.
  wp += noise3(wp * 0.9 + uTime * 0.25 + aSeed * 3.0) * uChaos * 0.025 * uExtent.y;

  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, uPointScale * (0.7 + 0.9 * aSeed) / -mv.z);

  vA = clamp(0.55 + wp.z / uExtent.y * 0.5, 0.3, 1.0);
  float tone = clamp(aSeed * 0.7 + base.x * 0.15 + 0.15, 0.0, 1.0);
  vCol = mix(vec3(0.0, 0.30, 0.65), vec3(0.02, 0.60, 0.74), tone);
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
const POINT_WORLD_SIZE = 0.016;
const HOLD_SECONDS = 5;
const MORPH_SECONDS = 2.4;

// Şekil koordinatları ekrana göre normalleştirilmiştir (x ve y yaklaşık -1..1).
type Shape = (r1: number, r2: number, g: number, out: Float32Array, o: number) => void;

const shapes: Shape[] = [
  // Halka
  (r1, r2, g, out, o) => {
    const t = r1 * TAU;
    const rad = 1 + g * 0.075;
    out[o] = Math.cos(t) * rad * 0.92;
    out[o + 1] = Math.sin(t) * rad * 0.82;
    out[o + 2] = (r2 - 0.5) * 0.3;
  },
  // Sonsuzluk işareti
  (r1, r2, g, out, o) => {
    const t = r1 * TAU;
    const den = 1 + Math.sin(t) ** 2;
    out[o] = (Math.cos(t) / den) * 0.98 + g * 0.04;
    out[o + 1] = ((Math.sin(t) * Math.cos(t)) / den) * 2.1 + g * 0.04;
    out[o + 2] = (r2 - 0.5) * 0.25;
  },
  // Eğik, dalgalı levha
  (r1, r2, g, out, o) => {
    const u = r1 * 2 - 1;
    const v = r2 * 2 - 1;
    out[o] = u * 0.95;
    out[o + 1] = v * 0.6 + Math.sin(u * 3.2) * 0.1 + g * 0.015;
    out[o + 2] = u * 0.55 + Math.sin(v * 3) * 0.18;
  },
  // Kesişen iki yörünge
  (r1, r2, g, out, o) => {
    const t = r1 * TAU;
    const angle = r2 < 0.5 ? 0.55 : -0.55;
    const x = Math.cos(t) * 0.97 + g * 0.035;
    const y = Math.sin(t) * 0.4 + g * 0.035;
    out[o] = x * Math.cos(angle) - y * Math.sin(angle);
    out[o + 1] = x * Math.sin(angle) + y * Math.cos(angle);
    out[o + 2] = (r2 - 0.5) * 0.3;
  },
];

export default function ParticleField() {
  const hostRef = useRef<HTMLDivElement>(null);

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(canvas);

    // Her şekil için her parçacığın konumunu bir kez hesapla.
    const targets = shapes.map((shape) => {
      const arr = new Float32Array(count * 3);
      return { shape, arr };
    });
    const seeds = new Float32Array(count);
    const rand = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < 4; k++) rand[i * 4 + k] = Math.random();
      seeds[i] = Math.random();
    }
    for (const { shape, arr } of targets) {
      for (let i = 0; i < count; i++) {
        const g = Math.sqrt(-2 * Math.log(rand[i * 4 + 2] + 1e-6)) * Math.cos(TAU * rand[i * 4 + 3]);
        shape(rand[i * 4], rand[i * 4 + 1], g, arr, i * 3);
      }
    }

    let current = 0;
    const positionAttr = new THREE.BufferAttribute(new Float32Array(targets[0].arr), 3);
    const targetAttr = new THREE.BufferAttribute(new Float32Array(targets[1].arr), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", positionAttr);
    geometry.setAttribute("aTarget", targetAttr);
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uTime: { value: 0 },
      uMix: { value: 0 },
      uChaos: { value: 0 },
      uHover: { value: 0 },
      uPointScale: { value: 1 },
      uExtent: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0, 0) },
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

    function draw() {
      uniforms.uTime.value = time;
      uniforms.uHover.value = hover;
      uniforms.uChaos.value = chaos;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      renderer.render(scene, camera);
    }

    function step(dt: number) {
      time += dt;

      // Belirli düzende şekil değişimi: bekle, geçiş yap, sıradaki şekle geç.
      phase += dt;
      if (phase > HOLD_SECONDS) {
        const mix = Math.min(1, (phase - HOLD_SECONDS) / MORPH_SECONDS);
        uniforms.uMix.value = mix;
        if (mix >= 1) {
          current = (current + 1) % targets.length;
          positionAttr.array.set(targets[current].arr);
          targetAttr.array.set(targets[(current + 1) % targets.length].arr);
          positionAttr.needsUpdate = true;
          targetAttr.needsUpdate = true;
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
      return () => {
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
