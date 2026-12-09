"use client";
// Komponen kontrol bersama: panel filter dan tombol terkunci bertooltip.
import { Children, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FiFilter, FiChevronDown, FiLock, FiRotateCcw, FiSearch } from "react-icons/fi";
import { btn, cx } from "./ui";

// panel filter
// Formulir GET dengan label di atas setiap isian. Di ponsel bisa dilipat.
// Pakai: <FilterPanel action="/kejadian" resetHref="/kejadian" aktif={2}>
//          <FilterField label="Jenis"><Select name="kategori">…</Select></FilterField>
//        </FilterPanel>
export function FilterPanel({ action, resetHref, aktif = 0, children, submitLabel = "Terapkan", kolom = 4, hidden = {}, className }) {
  const [open, setOpen] = useState(false);
  const grid = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
    5: "sm:grid-cols-2 lg:grid-cols-5",
    6: "sm:grid-cols-3 lg:grid-cols-6",
  }[kolom];
  return (
    <form action={action} method="get" className={cx("glass mb-6 rounded-2xl", className)}>
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3.5 text-sm lg:hidden"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 font-medium">
          <FiFilter className="h-4 w-4 text-aurora" /> Filter
          {aktif > 0 && <span className="rounded-full bg-aurora/15 px-2 py-0.5 text-[11px] text-aurora">{aktif} aktif</span>}
        </span>
        <FiChevronDown className={cx("h-4 w-4 text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>
      <div className={cx("border-t border-white/10 p-4 lg:block lg:border-t-0 lg:p-5", open ? "block" : "hidden")}>
        <div className={cx("grid gap-x-4 gap-y-3", grid)}>{children}</div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <p className="text-xs text-muted">
            {aktif > 0 ? `${aktif} filter sedang diterapkan.` : "Belum ada filter yang diterapkan."}
          </p>
          <div className="flex items-center gap-2">
            {resetHref && aktif > 0 && (
              <Link href={resetHref} className={cx(btn.ghost, "py-2")}>
                <FiRotateCcw className="h-3.5 w-3.5" /> Atur ulang
              </Link>
            )}
            <button type="submit" className={cx(btn.primary, "px-5 py-2")}>
              <FiSearch className="h-4 w-4" /> {submitLabel}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

// tombol terkunci
// Ditampilkan (bukan disembunyikan) bila pengguna tidak berhak, lengkap dengan
// alasan saat kursor diarahkan / disentuh / difokus. Tooltip dirender di <body>
// agar tidak terpotong tabel atau panel.
export function Locked({ reason, children, className, size = "small" }) {
  const ref = useRef(null);
  const [tip, setTip] = useState(null);

  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const lebar = 260;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - lebar / 2), window.innerWidth - lebar - 8);
    const atas = r.top > 110;
    setTip({ left, width: lebar, top: atas ? undefined : r.bottom + 8, bottom: atas ? window.innerHeight - r.top + 8 : undefined });
  };
  const hide = () => setTip(null);

  useEffect(() => {
    if (!tip) return;
    const t = () => setTip(null);
    window.addEventListener("scroll", t, true);
    return () => window.removeEventListener("scroll", t, true);
  }, [tip]);

  const base = size === "small" ? btn.small : size === "icon" ? btn.icon : btn.secondary;
  return (
    <>
      <span
        ref={ref}
        role="button"
        tabIndex={0}
        aria-disabled="true"
        aria-label={`${Children.toArray(children).filter((c) => typeof c === "string").join(" ").trim()} (terkunci): ${reason}`}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(e) => {
          e.preventDefault();
          tip ? hide() : show();
        }}
        className={cx(
          base,
          "cursor-not-allowed border-dashed opacity-50 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-none active:scale-100",
          className
        )}
      >
        <FiLock className="h-3 w-3" />
        {children}
      </span>
      {tip &&
        createPortal(
          <div
            role="tooltip"
            className="glass-menu animate-fade-in pointer-events-none fixed z-[90] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed text-ink/90"
            style={{ left: tip.left, width: tip.width, top: tip.top, bottom: tip.bottom }}
          >
            <span className="mb-0.5 flex items-center gap-1.5 font-semibold text-warn-waspada">
              <FiLock className="h-3 w-3" /> Tidak dapat diubah
            </span>
            {reason}
          </div>,
          document.body
        )}
    </>
  );
}
