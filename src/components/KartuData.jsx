"use client";
import { useId, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { cx } from "./ui";

export function DaftarKartu({ children, className }) {
  return <div className={cx("space-y-3 md:hidden print:hidden", className)}>{children}</div>;
}

export function KartuData({ avatar, judul, sub, badge, nilai, detail = [], aksi, redup = false, terbuka = false }) {
  const [buka, setBuka] = useState(terbuka);
  const id = useId();
  const isiDetail = detail.filter(([, isi]) => isi !== null && isi !== undefined && isi !== "");

  return (
    <div className={cx("glass overflow-hidden rounded-2xl transition", buka && "border-aurora/25", redup && "opacity-70")}>
      <button
        type="button"
        onClick={() => setBuka((x) => !x)}
        aria-expanded={buka}
        aria-controls={id}
        className="flex w-full items-start gap-3 p-4 text-left"
      >
        {avatar && <span className="shrink-0">{avatar}</span>}
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug">{judul}</span>
          {sub && <span className="mt-0.5 block text-xs text-aurora/80">{sub}</span>}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-2">
          {badge}
          <span className="flex items-center gap-2">
            {nilai && <span className="text-sm font-semibold">{nilai}</span>}
            <FiChevronDown className={cx("h-4 w-4 text-aurora transition-transform duration-300", buka && "rotate-180")} />
          </span>
        </span>
      </button>

      <div id={id} className={cx("grid transition-[grid-template-rows] duration-300 ease-out", buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="min-h-0 overflow-hidden">
          <div className="mx-4 border-t border-white/10 pb-4 pt-3">
            {isiDetail.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {isiDetail.map(([label, isi, lebar]) => (
                  <div key={label} className={cx("min-w-0", lebar === "penuh" && "col-span-2")}>
                    <dt className="text-[11px] text-muted">{label}</dt>
                    <dd className="mt-0.5 break-words text-sm">{isi}</dd>
                  </div>
                ))}
              </dl>
            )}
            {aksi && <div className="mt-4 flex flex-wrap gap-2">{aksi}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// Lingkaran inisial nama, warnanya tetap untuk nama yang sama
const WARNA = [
  "bg-[#e8604c]", "bg-[#d9487a]", "bg-[#8b6cf0]", "bg-[#5b7cf5]", "bg-[#2b9fd6]", "bg-[#22a88a]", "bg-[#d98b2b]",
];

export function Inisial({ nama, className }) {
  const kata = String(nama ?? "?").replace(/^(Kabupaten|Kota)\s+/i, "").trim().split(/\s+/);
  const huruf = (kata.length > 1 ? kata[0][0] + kata[1][0] : (kata[0] ?? "?").slice(0, 2)).toUpperCase();
  let h = 0;
  for (const c of String(nama ?? "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span className={cx("flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white", WARNA[h % WARNA.length], className)}>
      {huruf}
    </span>
  );
}

export function IkonBulat({ children, className }) {
  return (
    <span className={cx("flex h-11 w-11 items-center justify-center rounded-full border border-white/10", className)}>
      {children}
    </span>
  );
}