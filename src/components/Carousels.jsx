"use client";
// Carousel bergaya "kartu bertumpuk" (kartu tengah besar, kartu samping mengecil & miring)
// dan slider satu-per-satu. Isi kartu dirender di server lalu dikirim sebagai children.
import { Children, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { btn, cx } from "./ui";

function Controls({ n, active, setActive, go, label }) {
  if (n <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-4">
      <button type="button" className={btn.icon} onClick={() => go(-1)} aria-label={`${label} sebelumnya`}>
        <FiChevronLeft className="h-5 w-5" />
      </button>
      <div className="flex items-center gap-1.5">
        {Array.from({ length: n }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Tampilkan ${label} ${i + 1}`}
            aria-current={i === active ? "true" : undefined}
            className={cx(
              "h-1.5 rounded-full transition-all duration-500",
              i === active ? "w-7 bg-aurora shadow-[0_0_10px_var(--color-aurora)]" : "w-1.5 bg-white/25 hover:bg-white/50"
            )}
          />
        ))}
      </div>
      <button type="button" className={btn.icon} onClick={() => go(1)} aria-label={`${label} berikutnya`}>
        <FiChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

// Geser dengan jari / mouse
function useSwipe(go) {
  const start = useRef(null);
  return {
    onPointerDown: (e) => {
      start.current = e.clientX;
    },
    onPointerUp: (e) => {
      if (start.current === null) return;
      const dx = e.clientX - start.current;
      start.current = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    },
  };
}

export function FanCarousel({ children, label = "kartu", initial = 0 }) {
  const items = Children.toArray(children);
  const n = items.length;
  const [active, setActive] = useState(Math.min(initial, Math.max(n - 1, 0)));
  const go = (d) => setActive((a) => (a + d + n) % n);
  const swipe = useSwipe(go);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      className="outline-none"
    >
      <div
        className="relative mx-auto h-[420px] max-w-5xl touch-pan-y select-none [--step:118px] sm:h-[440px] sm:[--step:190px] lg:[--step:240px]"
        {...swipe}
      >
        {/* Cahaya aurora di belakang kartu tengah */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-[36rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-aurora/[0.12] blur-3xl" />
        {items.map((child, i) => {
          let off = i - active;
          if (n > 2) {
            if (off > n / 2) off -= n;
            if (off < -n / 2) off += n;
          }
          const abs = Math.abs(off);
          const shown = abs <= 2;
          return (
            <div
              key={i}
              aria-hidden={off !== 0}
              inert={!shown}
              onClickCapture={(e) => {
                if (off !== 0) {
                  e.preventDefault();
                  e.stopPropagation();
                  setActive(i);
                }
              }}
              className={cx(
                "absolute left-1/2 top-0 w-[250px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[280px]",
                off !== 0 && "cursor-pointer"
              )}
              style={{
                transform: `translateX(calc(-50% + var(--step) * ${off})) translateY(${abs * 18}px) scale(${1 - abs * 0.12}) rotate(${off * 2.5}deg)`,
                zIndex: 30 - abs,
                opacity: shown ? (abs === 2 ? 0.5 : 1) : 0,
                filter: abs ? `brightness(${1 - abs * 0.2}) saturate(${1 - abs * 0.2})` : "none",
              }}
            >
              {child}
            </div>
          );
        })}
      </div>
      <Controls n={n} active={active} setActive={setActive} go={go} label={label} />
    </div>
  );
}

// Slider satu kartu per tampilan dengan transisi geser + pudar
export function Slider({ children, label = "slide", interval = 0 }) {
  const items = Children.toArray(children);
  const n = items.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (d) => setActive((a) => (a + d + n) % n);
  const swipe = useSwipe(go);

  useEffect(() => {
    if (!interval || paused || n <= 1) return;
    const t = setInterval(() => setActive((a) => (a + 1) % n), interval);
    return () => clearInterval(t);
  }, [interval, paused, n]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative flex items-center gap-3 sm:gap-6">
        {n > 1 && (
          <button type="button" className={cx(btn.icon, "hidden shrink-0 sm:inline-flex")} onClick={() => go(-1)} aria-label={`${label} sebelumnya`}>
            <FiChevronLeft className="h-5 w-5" />
          </button>
        )}
        <div className="grid flex-1 touch-pan-y" {...swipe}>
          {items.map((child, i) => (
            <div
              key={i}
              aria-hidden={i !== active}
              inert={i !== active}
              className={cx(
                "col-start-1 row-start-1 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                i === active ? "translate-x-0 opacity-100" : i < active ? "-translate-x-8 opacity-0" : "translate-x-8 opacity-0"
              )}
            >
              {child}
            </div>
          ))}
        </div>
        {n > 1 && (
          <button type="button" className={cx(btn.icon, "hidden shrink-0 sm:inline-flex")} onClick={() => go(1)} aria-label={`${label} berikutnya`}>
            <FiChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="sm:hidden">
        <Controls n={n} active={active} setActive={setActive} go={go} label={label} />
      </div>
      <div className="hidden sm:block">
        {n > 1 && (
          <div className="mt-6 flex justify-center gap-1.5">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Tampilkan ${label} ${i + 1}`}
                className={cx("h-1.5 rounded-full transition-all duration-500", i === active ? "w-7 bg-aurora" : "w-1.5 bg-white/25 hover:bg-white/50")}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
