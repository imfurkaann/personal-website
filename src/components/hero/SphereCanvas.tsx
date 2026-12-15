"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Props = { alt: string; className?: string };

const FOV = 35;
// Tuval, kürenin taşan noktaları kesilmesin diye sahneden BOX kat büyük; kamera aynı oranda uzaklaşır, küre aynı boyda kalır.
const BOX = 1.6;
const CAMERA_Z = 4.2 * BOX;
const TRAIL = 10; // imlecin son konumları: iz boyunca küçük dağılma ve renk
const BRUSH = 0.075; // iz noktasının etki yarıçapı (tuval genişliğinin yarısına oranla)
const SPIN = 0.11; // rad/sn
const TILT = 0.32;

// Ashima 3B simplex gürültü (MIT): yüzeydeki akan açık/koyu lekeler ve kabuğun dalgalanması için.
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const VERTEX = /* glsl */ `
${NOISE}
attribute float aShell;
attribute float aSeed;
uniform float uTime;
uniform float uSize;
uniform float uScale;
uniform float uAspect;
uniform vec3 uTrail[${TRAIL}];
varying float vShade;
varying float vAlpha;
varying float vHot;

void main() {
  vec3 dir = normalize(position);
  // Akan lekeler: düşük frekanslı gürültü yüzeyi açık ve koyu bölgelere ayırır.
  float n = snoise(dir * 1.05 + vec3(uTime * 0.07, uTime * 0.05, -uTime * 0.06));
  float fine = snoise(dir * 4.5 - vec3(uTime * 0.12));
  float r = aShell + n * 0.07 + fine * 0.025;
  vec4 mv = modelViewMatrix * vec4(dir * r, 1.0);

  // İmleç izi: her iz noktası yakındaki noktaları biraz iter ve renklendirir; iz söndükçe noktalar yerine döner.
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 push = vec2(0.0);
  float f = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec3 t = uTrail[i];
    if (t.z <= 0.0) continue;
    vec2 d = ndc - t.xy;
    d.x *= uAspect;
    float dist = length(d);
    float w = t.z * smoothstep(${BRUSH.toFixed(3)}, 0.0, dist);
    if (w <= 0.0) continue;
    push += (dist > 0.0001 ? d / dist : vec2(0.0)) * w;
    f = max(f, w);
  }
  push.x /= uAspect;
  vec3 viewN = normalize(mat3(modelViewMatrix) * dir);
  float kick = 0.5 + fract(aSeed * 13.7);
  mv.xyz += (vec3(push, 0.0) * 0.06 + viewN * f * 0.05) * kick;

  gl_Position = projectionMatrix * mv;
  vShade = n * 0.5 + 0.5;
  vAlpha = mix(0.28, 1.0, smoothstep(-0.7, 0.5, viewN.z));
  vHot = f;
  float s = uSize * (0.55 + fract(aSeed * 7.31) * 1.0);
  gl_PointSize = s * uScale / -mv.z;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 uDark;
uniform vec3 uMid;
uniform vec3 uLight;
uniform vec3 uHot;
varying float vShade;
varying float vAlpha;
varying float vHot;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float edge = smoothstep(0.5, 0.32, d);
  vec3 col = mix(uDark, uMid, smoothstep(0.38, 0.62, vShade));
  col = mix(col, uLight, smoothstep(0.62, 0.86, vShade));
  col = mix(col, uHot, vHot);
  gl_FragColor = vec4(col, edge * vAlpha);
}`;

function hexToRgb(css: string): [number, number, number] {
  const m = css.trim().match(/^#?([0-9a-f]{6})$/i);
  const n = m ? parseInt(m[1], 16) : 0x1f3dff;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Binlerce noktadan oluşan, kenarları dağınık, yüzeyinde lekeler akan mavi küre. İmleç yaklaşınca noktalar dağılır. */
export function SphereCanvas({ alt, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    // three yalnızca burada, istemcide ve ilk boyamadan sonra yüklenir.
    import("three").then((THREE) => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
      } catch {
        return; // WebGL yoksa küre çizilmez; sayfa yine çalışır.
      }
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 20);
      camera.position.z = CAMERA_Z;

      const mobile = canvas.clientWidth < 480;
      const n = mobile ? 22000 : 60000;
      const pos = new Float32Array(n * 3);
      const shell = new Float32Array(n);
      const seed = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        // Düzgün dağılmış yön: Gauss vektörünü normalle.
        let x = 0, y = 0, z = 0, l = 0;
        do {
          x = Math.random() * 2 - 1;
          y = Math.random() * 2 - 1;
          z = Math.random() * 2 - 1;
          l = x * x + y * y + z * z;
        } while (l > 1 || l < 1e-4);
        l = Math.sqrt(l);
        pos[i * 3] = x / l;
        pos[i * 3 + 1] = y / l;
        pos[i * 3 + 2] = z / l;
        // Kalın kabuk; %7'si yüzeyden taşan başıboş noktalar (pürüzlü kenar).
        shell[i] = Math.random() < 0.07 ? 1.0 + Math.random() * 0.2 : 0.8 + Math.pow(Math.random(), 0.55) * 0.2;
        seed[i] = Math.random();
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geometry.setAttribute("aShell", new THREE.BufferAttribute(shell, 1));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

      const brand = hexToRgb(getComputedStyle(canvas).getPropertyValue("--brand"));
      const mix = (t: number, to: number) => {
        const [r, g, b] = brand.map((c) => c + (to - c) * t);
        return new THREE.Vector3(r, g, b);
      };
      const uniforms = {
        uTime: { value: 0 },
        uSize: { value: mobile ? 0.022 : 0.016 },
        uScale: { value: 1 },
        uAspect: { value: 1 },
        uTrail: { value: Array.from({ length: TRAIL }, () => new THREE.Vector3(0, 0, 0)) },
        uDark: { value: mix(0.74, 0) }, // koyu lacivert
        uMid: { value: mix(0, 0) }, // site mavisi
        uLight: { value: mix(0.55, 1) }, // açık mavi
        uHot: { value: new THREE.Vector3(0.22, 0.8, 1) }, // imlecin geçtiği yer: camgöbeği
      };
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
      });
      const points = new THREE.Points(geometry, material);
      points.rotation.x = TILT;
      scene.add(points);

      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        uniforms.uAspect.value = w / h;
        uniforms.uScale.value = (h * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));
        renderer.render(scene, camera);
      };

      // İmleç: hedef konum ve yakınlık; değerler yumuşakça izlenir, imleç gidince noktalar yerine döner.
      const target = { x: 9, y: 9, near: 0 };
      const onPointer = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        target.x = x;
        target.y = y;
        target.near = Math.abs(x) < 1 && Math.abs(y) < 1 ? 1 : 0;
      };
      const onLeave = (e: PointerEvent) => {
        if (!e.relatedTarget) target.near = 0;
      };

      let raf = 0;
      let visible = true;
      let last = 0;
      let angle = 0.6;
      let spin = SPIN;
      let head = 0;
      const frame = (now: number) => {
        raf = 0;
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now;
        const k = 1 - Math.pow(0.001, dt); // kare hızından bağımsız yumuşatma
        // İz: imleç yeterince ilerleyince yeni nokta eklenir, tüm noktalar zamanla söner.
        const trail = uniforms.uTrail.value;
        for (const p of trail) p.z = Math.max(0, p.z - dt * 0.9);
        if (target.near) {
          const lastPt = trail[head];
          if (lastPt.z <= 0 || Math.hypot(target.x - lastPt.x, target.y - lastPt.y) > BRUSH * 0.45) {
            head = (head + 1) % TRAIL;
            trail[head].set(target.x, target.y, 1);
          } else {
            lastPt.z = 1;
          }
        }
        spin += (SPIN + (target.near ? target.x * 0.35 : 0) - spin) * k;
        angle += spin * dt;
        points.rotation.y = angle;
        uniforms.uTime.value += dt;
        renderer.render(scene, camera);
        schedule();
      };
      function schedule() {
        if (!raf && visible && !reduce) raf = requestAnimationFrame(frame);
      }

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          last = 0;
          schedule();
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      });
      io.observe(canvas);
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      points.rotation.y = angle;
      resize();
      canvas.dataset.ready = "1";
      if (!reduce) {
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("pointerout", onLeave);
        schedule();
      }

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("pointerout", onLeave);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [reduce]);

  return <canvas ref={ref} role="img" aria-label={alt} className={className} />;
}
