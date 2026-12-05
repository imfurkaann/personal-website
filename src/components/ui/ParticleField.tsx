"use client";

import { useEffect, useRef } from "react";

type Three = typeof import("three");

// Fareyle itilen, bırakılınca yayla yerine dönen yumuşak küre bulutu.
function start(THREE: Three, host: HTMLElement): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer: InstanceType<Three["WebGLRenderer"]>;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  } catch {
    return () => {};
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.AmbientLight(0xffffff, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 6);
  scene.add(key);

  const COUNT = host.clientWidth < 640 ? 900 : 1900;
  const RADIUS = 2.4;
  const geometry = new THREE.SphereGeometry(1, 16, 12);
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  const home = new Float32Array(COUNT * 3);
  const pos = new Float32Array(COUNT * 3);
  const vel = new Float32Array(COUNT * 3);
  const phase = new Float32Array(COUNT);
  const size = new Float32Array(COUNT);
  const light = new THREE.Color(0xcad6e3);
  const dark = new THREE.Color(0x7d91a8);
  const tint = new THREE.Color();

  for (let i = 0; i < COUNT; i++) {
    // Kürenin içinde rastgele nokta; kenara doğru biraz daha yoğun.
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const r = RADIUS * Math.pow(Math.random(), 0.45);
    const s = Math.sqrt(1 - u * u);
    home[i * 3] = r * s * Math.cos(a) * 1.05;
    home[i * 3 + 1] = r * u * 0.92;
    home[i * 3 + 2] = r * s * Math.sin(a) * 0.85;
    pos.set(home.subarray(i * 3, i * 3 + 3), i * 3);
    phase[i] = Math.random() * Math.PI * 2;
    size[i] = 0.04 + Math.pow(Math.random(), 2.2) * 0.12;
    tint.copy(light).lerp(dark, Math.random());
    mesh.setColorAt(i, tint);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();
  const pointer = { x: 0, y: 0, active: false };
  const smooth = { x: 0, y: 0 };
  let groupScale = 1;
  let width = 1;
  let height = 1;

  function layout() {
    width = host.clientWidth || 1;
    height = host.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const viewH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const viewW = viewH * camera.aspect;
    groupScale = Math.min(0.78, (viewW * 0.92) / (RADIUS * 2.1), (viewH * 0.62) / (RADIUS * 2));
    group.scale.setScalar(groupScale);
    group.position.y = viewH * (width < 768 ? 0.14 : 0.1);
  }

  const ray = new THREE.Vector3();
  const hit = new THREE.Vector3();
  function pointerToLocal() {
    const ndcX = (pointer.x / width) * 2 - 1;
    const ndcY = -(pointer.y / height) * 2 + 1;
    ray.set(ndcX, ndcY, 0.5).unproject(camera).sub(camera.position).normalize();
    const t = -camera.position.z / ray.z;
    hit.copy(camera.position).addScaledVector(ray, t);
    return {
      x: (hit.x - group.position.x) / groupScale,
      y: (hit.y - group.position.y) / groupScale,
    };
  }

  function step(dt: number, time: number) {
    smooth.x += (pointer.x - smooth.x) * Math.min(1, dt * 14);
    smooth.y += (pointer.y - smooth.y) * Math.min(1, dt * 14);
    const saved = { x: pointer.x, y: pointer.y };
    pointer.x = smooth.x;
    pointer.y = smooth.y;
    const m = pointer.active ? pointerToLocal() : null;
    pointer.x = saved.x;
    pointer.y = saved.y;

    const reach = 1.5;
    const damp = Math.exp(-4.5 * dt);
    for (let i = 0; i < COUNT; i++) {
      const k = i * 3;
      const drift = 0.05;
      const hx = home[k] + Math.sin(time * 0.6 + phase[i]) * drift;
      const hy = home[k + 1] + Math.cos(time * 0.5 + phase[i] * 1.3) * drift;
      const hz = home[k + 2] + Math.sin(time * 0.4 + phase[i] * 0.7) * drift;
      let ax = (hx - pos[k]) * 16;
      let ay = (hy - pos[k + 1]) * 16;
      let az = (hz - pos[k + 2]) * 16;
      if (m) {
        const dx = pos[k] - m.x;
        const dy = pos[k + 1] - m.y;
        const d = Math.hypot(dx, dy);
        if (d < reach) {
          const f = Math.pow(1 - d / reach, 2) * 70;
          const inv = 1 / (d + 0.001);
          ax += dx * inv * f;
          ay += dy * inv * f;
          az += (pos[k + 2] >= 0 ? 1 : -1) * f * 0.35;
        }
      }
      vel[k] = (vel[k] + ax * dt) * damp;
      vel[k + 1] = (vel[k + 1] + ay * dt) * damp;
      vel[k + 2] = (vel[k + 2] + az * dt) * damp;
      pos[k] += vel[k] * dt;
      pos[k + 1] += vel[k + 1] * dt;
      pos[k + 2] += vel[k + 2] * dt;
    }
    write();
  }

  function write() {
    for (let i = 0; i < COUNT; i++) {
      const k = i * 3;
      dummy.position.set(pos[k], pos[k + 1], pos[k + 2]);
      dummy.scale.setScalar(size[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  let frame = 0;
  let last = performance.now();
  let visible = true;

  function loop(now: number) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    step(dt, now / 1000);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(loop);
  }
  function play() {
    if (reduced || frame || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  layout();
  write();
  renderer.render(scene, camera);

  const onMove = (e: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    const inside = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height;
    if (inside && !pointer.active) {
      smooth.x = pointer.x;
      smooth.y = pointer.y;
    }
    pointer.active = inside;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  const onVisibility = () => (document.hidden ? pause() : play());

  const resize = new ResizeObserver(() => {
    layout();
    if (reduced) renderer.render(scene, camera);
  });
  resize.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play();
    else pause();
  });
  io.observe(host);

  if (!reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    play();
  }

  return () => {
    pause();
    window.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    resize.disconnect();
    io.disconnect();
    geometry.dispose();
    material.dispose();
    mesh.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

export function ParticleField({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    import("three").then((THREE) => {
      if (!disposed) cleanup = start(THREE, host);
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
