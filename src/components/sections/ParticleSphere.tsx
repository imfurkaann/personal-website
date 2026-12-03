"use client";

import { useEffect, useRef } from "react";

// Ana sayfa kahramanı: WebGL ile çizilen, noktalardan oluşan dalgalı küre.
// Bağımlılık yok; simplex gürültüsü köşe gölgelendiricisinde çalışır.
// - Küre yavaşça döner, yüzeyi sürekli hafifçe dalgalanır.
// - İmleç kürenin yakınındayken dalga güçlenir, noktalar imleçten kaçar.
// - İmleç ekranın üstüne (menüye) yaklaştıkça küre üstte konik bir uca çekilir;
//   imleç inince yay ve sönümleme ile yuvarlak forma döner.
// - Ekranda değilken, sekme gizliyken ve hareket azaltma açıkken animasyon çalışmaz.

const vertexSource = `
attribute vec3 aPos;
attribute float aSeed;
uniform float uTime, uRot, uR, uEnergy, uHover, uPinch, uCamZ, uF, uAspect, uPointScale, uTipX, uOffY;
uniform vec3 uMouse;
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

void main(){
  vec3 n = aPos;
  float w1 = snoise(n * 1.4 + vec3(0.0, uTime * 0.25, 0.0));
  float w2 = snoise(n * 3.2 - vec3(uTime * 0.35, 0.0, 0.0));
  float amp = 0.07 + 0.15 * uEnergy;
  float disp = w1 * amp + w2 * amp * 0.35;
  vec3 p = n * (uR * (1.0 + disp));

  float c = cos(uRot), s = sin(uRot);
  vec3 wp = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);

  // İmleçten kaçış.
  vec3 d = wp - uMouse;
  float dist = length(d);
  wp += normalize(d + vec3(0.0001)) * exp(-dist * dist / 0.3) * uHover * 0.4;

  // Menüye doğru konik sivrilme: üst kapaktaki noktalar eksene toplanır ve yükselir.
  float cap = smoothstep(0.05, 1.0, n.y);
  float k = cap * cap * uPinch;
  float pull = clamp(k * 0.85, 0.0, 1.0);
  wp.x = mix(wp.x, uTipX, pull);
  wp.z = mix(wp.z, 0.0, pull);
  wp.y += k * uR * 0.85;
  wp.y += uOffY;

  vec3 v = wp - vec3(0.0, 0.0, uCamZ);
  float zc = (-(20.0 + 0.1) / (20.0 - 0.1)) * v.z + (-2.0 * 20.0 * 0.1 / (20.0 - 0.1));
  gl_Position = vec4(uF / uAspect * v.x, uF * v.y, zc, -v.z);
  gl_PointSize = max(1.4, uPointScale * (0.8 + 0.7 * aSeed) / -v.z);

  float depth = clamp((wp.z + uR) / (2.0 * uR), 0.0, 1.0);
  vA = mix(0.16, 0.95, smoothstep(0.0, 1.0, depth));
  vCol = mix(vec3(0.02, 0.27, 0.58), vec3(0.02, 0.60, 0.72), clamp(w1 * 0.6 + 0.5 + aSeed * 0.25, 0.0, 1.0));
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

const RADIUS = 1.2;
const FOV = (40 * Math.PI) / 180;
const POINT_WORLD_SIZE = 0.014;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("[sphere]", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function ParticleSphere() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("[sphere]", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    host.appendChild(canvas);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small =
      window.matchMedia("(max-width: 47.99rem)").matches ||
      window.matchMedia("(pointer: coarse)").matches;
    const count = small ? 3500 : 9000;

    // Fibonacci küresi: noktalar yüzeyde eşit dağılır.
    const data = new Float32Array(count * 4);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (2 * (i + 0.5)) / count;
      const r = Math.sqrt(1 - y * y);
      const phi = i * golden;
      data[i * 4] = Math.cos(phi) * r;
      data[i * 4 + 1] = y;
      data[i * 4 + 2] = Math.sin(phi) * r;
      data[i * 4 + 3] = Math.random();
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    const aSeed = gl.getAttribLocation(program, "aSeed");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(aSeed);
    gl.vertexAttribPointer(aSeed, 1, gl.FLOAT, false, 16, 12);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      time: u("uTime"),
      rot: u("uRot"),
      r: u("uR"),
      energy: u("uEnergy"),
      hover: u("uHover"),
      pinch: u("uPinch"),
      camZ: u("uCamZ"),
      f: u("uF"),
      aspect: u("uAspect"),
      pointScale: u("uPointScale"),
      tipX: u("uTipX"),
      offY: u("uOffY"),
      mouse: u("uMouse"),
    };

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const f = 1 / Math.tan(FOV / 2);
    let width = 1;
    let height = 1;
    let camZ = 4.2;
    let halfH = 1;
    let halfW = 1;
    let offY = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
      const rect = host!.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      const aspect = width / height;
      // Küre her ekran oranında sığsın.
      camZ = Math.max(4.2, (RADIUS * 1.45) / (Math.tan(FOV / 2) * aspect));
      halfH = Math.tan(FOV / 2) * camZ;
      halfW = halfH * aspect;
      offY = -halfH * 0.08;
      gl!.uniform1f(uniforms.camZ, camZ);
      gl!.uniform1f(uniforms.aspect, aspect);
      gl!.uniform1f(uniforms.offY, offY);
      gl!.uniform1f(uniforms.pointScale, (POINT_WORLD_SIZE * canvas.height * f) / 2);
    }

    gl.uniform1f(uniforms.r, RADIUS);
    gl.uniform1f(uniforms.f, f);
    resize();

    // Durum: imleç, hover enerjisi ve yay fiziğiyle sivrilme.
    const pointer = { x: -1, y: -1, inside: false };
    const mouse = { x: 0, y: 0 };
    let energy = 0;
    let hover = 0;
    let pinch = 0;
    let pinchVelocity = 0;
    let tipX = 0;
    let rotation = 0;
    let time = 0;

    function draw() {
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.uniform1f(uniforms.time, time);
      gl!.uniform1f(uniforms.rot, rotation);
      gl!.uniform1f(uniforms.energy, energy);
      gl!.uniform1f(uniforms.hover, hover);
      gl!.uniform1f(uniforms.pinch, pinch);
      gl!.uniform1f(uniforms.tipX, tipX);
      gl!.uniform3f(uniforms.mouse, mouse.x, mouse.y - offY, RADIUS);
      gl!.drawArrays(gl!.POINTS, 0, count);
    }

    function step(dt: number) {
      time += dt;
      rotation += dt * 0.12;

      const rect = host!.getBoundingClientRect();
      // İmleç konumunu küre düzlemindeki dünya koordinatına çevir.
      const planeHalfH = Math.tan(FOV / 2) * (camZ - RADIUS);
      const planeHalfW = planeHalfH * (width / height);
      const targetX = pointer.inside ? ((pointer.x - rect.left) / width - 0.5) * 2 * planeHalfW : 0;
      const targetY = pointer.inside ? (0.5 - (pointer.y - rect.top) / height) * 2 * planeHalfH : 0;
      mouse.x += (targetX - mouse.x) * Math.min(1, dt * 10);
      mouse.y += (targetY - mouse.y) * Math.min(1, dt * 10);

      // İmleç kürenin çevresindeyse dalga güçlenir.
      const cx = rect.left + width / 2;
      const cy = rect.top + height / 2 - (offY / (2 * halfH)) * height;
      const radiusPx = (RADIUS / (2 * halfW)) * width;
      const near = pointer.inside && Math.hypot(pointer.x - cx, pointer.y - cy) < radiusPx * 1.7;
      energy += ((near ? 1 : 0) - energy) * Math.min(1, dt * 3);
      hover += ((near ? 1 : 0) - hover) * Math.min(1, dt * 6);

      // Ekranın üst bölümüne yaklaştıkça sivrilme hedefi 1'e çıkar.
      const rel = pointer.inside ? pointer.y / window.innerHeight : 1;
      const target = Math.min(1, Math.max(0, (0.55 - rel) / 0.45));
      const stiffness = 70;
      const damping = 7;
      pinchVelocity += (stiffness * (target - pinch) - damping * pinchVelocity) * dt;
      pinch += pinchVelocity * dt;
      pinch = Math.max(0, pinch);

      const tipTarget = pointer.inside ? Math.max(-0.7, Math.min(0.7, mouse.x * 0.5)) : 0;
      tipX += (tipTarget - tipX) * Math.min(1, dt * 5);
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
        canvas.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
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
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />;
}
