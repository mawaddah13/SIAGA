// Grafik sederhana dengan HTML + CSS (tanpa library grafik).
import Link from "next/link";
import { cx } from "./ui";
import { RISIKO_HEX, KATEGORI_HEX } from "@/lib/constants";
import { formatAngka } from "@/lib/format";

// Batang horizontal, mis. jumlah kejadian per kabupaten
export function BarList({ items, valueKey = "jumlah", labelKey = "nama", hrefFor, color = "#F03D16", split }) {
  const max = Math.max(1, ...items.map((i) => i[valueKey]));
  if (items.length === 0) return <p className="py-6 text-center text-sm text-muted">Tidak ada data pada filter ini.</p>;
  return (
    <ul className="space-y-3">
      {items.map((item, index) => {
        const width = (item[valueKey] / max) * 100;
        const label = hrefFor ? (
          <Link href={hrefFor(item)} className="truncate transition hover:text-aurora">{item[labelKey]}</Link>
        ) : (
          <span className="truncate">{item[labelKey]}</span>
        );
        return (
          <li key={item.id ?? item[labelKey]} className="group">
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              {label}
              <span className="shrink-0 font-medium tabular-nums">{formatAngka(item[valueKey])}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/5">
              {split ? (
                <div className="animate-grow-x flex h-full origin-left" style={{ width: `${width}%`, animationDelay: `${index * 40}ms` }}>
                  {split.map((s) => (
                    <div key={s.key} style={{ width: `${item[valueKey] ? (item[s.key] / item[valueKey]) * 100 : 0}%`, background: s.color }} />
                  ))}
                </div>
              ) : (
                <div
                  className="animate-grow-x h-full origin-left rounded-full transition-[filter] group-hover:brightness-125"
                  style={{ width: `${width}%`, background: color, animationDelay: `${index * 40}ms` }}
                />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// Batang vertikal bertumpuk per bulan (banjir + longsor)
export function MonthlyChart({ data, height = 180 }) {
  const max = Math.max(1, ...data.map((d) => d.banjir + d.longsor));
  return (
    <div>
      <div className="flex items-end gap-1.5 sm:gap-2" style={{ height }}>
        {data.map((d, index) => {
          const total = d.banjir + d.longsor;
          return (
            <div key={d.bulan} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg glass-strong px-2 py-1 text-[11px] opacity-0 shadow-lg transition group-hover:opacity-100">
                {d.label}: {total} kejadian
                <br />
                <span className="text-banjir">{d.banjir} banjir</span> · <span className="text-longsor">{d.longsor} longsor</span>
              </div>
              <div
                className="animate-grow-y flex origin-bottom flex-col justify-end overflow-hidden rounded-t-md transition group-hover:brightness-125"
                style={{ height: `${(total / max) * 100}%`, animationDelay: `${index * 35}ms`, minHeight: total ? 4 : 0 }}
              >
                <div style={{ flex: d.longsor, background: KATEGORI_HEX.longsor }} />
                <div style={{ flex: d.banjir, background: KATEGORI_HEX.banjir }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2">
        {data.map((d, i) => (
          <span key={d.bulan} className={cx("flex-1 truncate text-center text-[10px] text-muted", data.length > 12 && i % 2 && "invisible")}>
            {d.label}
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: KATEGORI_HEX.banjir }} /> Banjir</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: KATEGORI_HEX.longsor }} /> Tanah longsor</span>
      </div>
    </div>
  );
}

// Diagram donat dengan conic-gradient
export function Donut({ items, size = 150, centerLabel = "kejadian" }) {
  const total = items.reduce((s, i) => s + i.jumlah, 0);
  let acc = 0;
  const stops = items
    .map((i) => {
      const color = i.color ?? RISIKO_HEX[i.kode] ?? "#94A3B8";
      const from = total ? (acc / total) * 360 : 0;
      acc += i.jumlah;
      const to = total ? (acc / total) * 360 : 0;
      return `${color} ${from}deg ${to}deg`;
    })
    .join(", ");
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div
        className="animate-spin-in relative shrink-0 rounded-full"
        style={{ width: size, height: size, background: total ? `conic-gradient(${stops})` : "rgba(255,255,255,0.06)" }}
      >
        <div className="absolute inset-[18%] flex flex-col items-center justify-center rounded-full bg-panel">
          <span className="font-display text-3xl font-semibold">{formatAngka(total)}</span>
          <span className="text-[11px] text-muted">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {items.map((i) => (
          <li key={i.kode} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: i.color ?? RISIKO_HEX[i.kode] ?? "#94A3B8" }} />
              {i.nama}
            </span>
            <span className="tabular-nums text-muted">
              {formatAngka(i.jumlah)} <span className="text-xs">({total ? Math.round((i.jumlah / total) * 100) : 0}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
