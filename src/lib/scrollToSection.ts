/** Sayfayı bir bölümün başına süre sabit, yumuşak biçimde kaydırır; kullanıcı tekerlek, dokunma ya da tuşa basarsa durur. */
export function scrollToSection(id: string, reduce = false): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  const to = id === "home" ? 0 : Math.min(maxY, Math.max(0, el.getBoundingClientRect().top + window.scrollY));
  const from = window.scrollY;
  const dist = to - from;
  if (reduce || Math.abs(dist) < 4) {
    window.scrollTo({ top: to, behavior: "instant" });
    return true;
  }
  const dur = Math.min(1600, 600 + Math.abs(dist) * 0.1);
  const start = performance.now();
  let raf = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    window.scrollTo({ top: from + dist * ease(t), behavior: "instant" });
    if (t < 1) raf = requestAnimationFrame(step);
    else stop();
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  raf = requestAnimationFrame(step);
  return true;
}
