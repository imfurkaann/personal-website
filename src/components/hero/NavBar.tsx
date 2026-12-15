"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { LocaleSwitch } from "@/components/ui/LocaleSwitch";
import { SeloveBurst } from "@/components/ui/SeloveBurst";
import { scrollToSection } from "@/lib/scrollToSection";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { Locale } from "@/lib/i18n/routing";
import s from "./Nav.module.css";

type Props = {
  email: string;
  links: { id: string; label: string }[];
  locale: { target: Locale; label: string; text: string };
  text: { label: string; home: string; copy: string; copyShort: string; copyLabel: string; copied: string; copiedLive: string };
};

const HIDE_AFTER = 70;
const SHOW_AFTER = 24;
const ALWAYS_VISIBLE = 80;
const COPY_RESET_MS = 1600;
const TAPS_NEEDED = 5;

export function NavBar({ email, links, locale, text }: Props) {
  const reduce = useReducedMotion();
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number>(0);
  const [love, setLove] = useState(false);
  const taps = useRef<number[]>([]);

  // Aşağı kaydırınca gizle, yukarı kaydırınca göster; aktif bölümü bul.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let raf = 0;
    let lastY = window.scrollY;
    let anchor = lastY;
    let dir = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const d = Math.sign(y - lastY);
      if (d !== 0 && d !== dir) {
        dir = d;
        anchor = lastY;
      }
      lastY = y;
      const focused = header.contains(document.activeElement);
      if (y < ALWAYS_VISIBLE || focused || anchor - y > SHOW_AFTER) header.classList.remove(s.away);
      else if (y - anchor > HIDE_AFTER) header.classList.add(s.away);

      const line = window.innerHeight * 0.45;
      let current: string | null = null;
      for (const { id } of links) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onFocus = () => header.classList.remove(s.away);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    header.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      header.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(raf);
    };
  }, [links]);

  // Kayan işaretçi: üzerine gelinen ya da aktif bağlantının altına gider.
  const target = hover ?? active;
  const placeMark = useCallback(() => {
    const list = listRef.current;
    const mark = markRef.current;
    if (!list || !mark) return;
    const a = target ? list.querySelector<HTMLElement>(`[data-id="${target}"]`) : null;
    if (!a) {
      mark.style.opacity = "0";
      return;
    }
    mark.style.opacity = "1";
    mark.style.width = `${a.offsetWidth}px`;
    mark.style.transform = `translateX(${a.offsetLeft}px)`;
  }, [target]);

  useLayoutEffect(() => {
    placeMark();
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(placeMark);
    ro.observe(list);
    return () => ro.disconnect();
  }, [placeMark]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // Sürpriz gif'i önceden indir ki beş tıkta hemen görünsün.
  useEffect(() => {
    const id = window.setTimeout(() => {
      new window.Image().src = "/gifs/rose-cat.gif";
      new window.Image().src = "/gifs/dancing-kitten.gif";
    }, 3000);
    return () => window.clearTimeout(id);
  }, []);

  // Logoya 2 saniye içinde beş kez tıklanırsa küçük bir sürpriz.
  const tapLogo = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((x) => now - x < 2000), now];
    if (taps.current.length >= TAPS_NEEDED) {
      taps.current = [];
      setLove(true);
    }
  };

  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!scrollToSection(id, reduce)) return;
    e.preventDefault();
    history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), COPY_RESET_MS);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <header ref={headerRef} className={s.nav}>
      {love ? <SeloveBurst onDone={() => setLove(false)} /> : null}
      <a href="#home" onClick={(e) => { tapLogo(); go("home")(e); }} className={`pill ${s.logo}`} aria-label={text.home}>
        <span aria-hidden="true">FÇ</span>
      </a>

      <nav aria-label={text.label} className={`pill ${s.center}`}>
        <span ref={markRef} className={s.mark} aria-hidden="true" />
        <ul ref={listRef} className={s.list} onMouseLeave={() => setHover(null)}>
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                data-id={id}
                onClick={go(id)}
                onMouseEnter={() => setHover(id)}
                onFocus={() => setHover(id)}
                onBlur={() => setHover(null)}
                aria-current={active === id ? "location" : undefined}
                className={`${s.link} ${target === id ? s.on : ""}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className={s.right}>
        <LocaleSwitch target={locale.target} label={locale.label} text={locale.text} className={`pill ${s.locale}`} />
        <div className={`pill ${s.mail}`}>
          <span className={s.address}>{email}</span>
          <button type="button" onClick={copy} aria-label={text.copyLabel} className={`${s.copy} ${copied ? s.ok : ""}`}>
            {copied ? (
              <>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                  <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{text.copied}</span>
              </>
            ) : (
              <>
                <span className={s.wide}>{text.copy}</span>
                <span className={s.narrow}>{text.copyShort}</span>
              </>
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? text.copiedLive : ""}
          </span>
        </div>
      </div>
    </header>
  );
}
