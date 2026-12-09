"use client";
// Peta interaktif OpenStreetMap tanpa library peta.
// Cara kerja singkat:
//  1. Posisi lat/lng diubah menjadi koordinat piksel dunia (proyeksi Web Mercator, lihat lib/geo.js).
//  2. Gambar ubin (tile) 256x256 dari tile.openstreetmap.org disusun sesuai posisi tengah peta.
//  3. Penanda kejadian ditempatkan di atas tile berdasarkan koordinat dari database.
//  4. Geser (drag), zoom (tombol/scroll/pinch), dan klik ditangani dengan Pointer Events.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FiPlus, FiMinus, FiMaximize, FiX, FiArrowRight, FiMapPin } from "react-icons/fi";
import { FaWater, FaMountain } from "react-icons/fa";
import { project, unproject, fitZoom, tilesFor, SULSEL_BOUNDS } from "@/lib/geo";
import { RISIKO_HEX } from "@/lib/constants";
import { formatWaktu } from "@/lib/format";
import { KategoriBadge, RisikoBadge, StatusBadge, cx } from "./ui";

const MIN_ZOOM = 6;
const MAX_ZOOM = 17;
const clampZoom = (z) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));

// Batas geser: area Sulawesi Selatan ditambah sedikit margin
function clampView(v) {
  const a = project(SULSEL_BOUNDS.north + 1.5, SULSEL_BOUNDS.west - 1.5, v.zoom);
  const b = project(SULSEL_BOUNDS.south - 1.5, SULSEL_BOUNDS.east + 1.5, v.zoom);
  return {
    zoom: v.zoom,
    cx: Math.min(Math.max(v.cx, a.x), b.x),
    cy: Math.min(Math.max(v.cy, a.y), b.y),
  };
}

function viewFor(lat, lng, zoom) {
  const p = project(lat, lng, zoom);
  return clampView({ zoom, cx: p.x, cy: p.y });
}

function fitSulsel(w, h) {
  const zoom = fitZoom(SULSEL_BOUNDS, w, h, MIN_ZOOM, 10);
  const a = project(SULSEL_BOUNDS.north, SULSEL_BOUNDS.west, zoom);
  const b = project(SULSEL_BOUNDS.south, SULSEL_BOUNDS.east, zoom);
  return { zoom, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
}

export default function MapView({
  markers = [],
  className = "h-[480px]",
  initialFocus = null, // { lat, lng, zoom } - tampilan awal
  focusRequest = null, // { lat, lng, zoom, key } - pindahkan peta saat key berubah
  selectedId: controlledSelected,
  onSelect,
  labels = [], // [{ id, nama, lat, lng, jumlah }]
  onLabelClick,
  pick = null, // { lat, lng } titik pilihan (mode input koordinat)
  onPick = null,
  detailHref = (m) => `/kejadian/${m.id}`,
  showLegend = true,
  showPopup = true,
}) {
  const containerRef = useRef(null);
  const gesture = useRef({ pointers: new Map(), drag: null, pinchDist: 0 });
  const lastWheel = useRef(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState(null);
  const [localSelected, setLocalSelected] = useState(null);
  const selectedId = controlledSelected !== undefined ? controlledSelected : localSelected;

  // Ukuran kontainer (responsif)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const initialView = useMemo(() => {
    if (!size.w || !size.h) return null;
    if (initialFocus) return viewFor(initialFocus.lat, initialFocus.lng, initialFocus.zoom ?? 11);
    return fitSulsel(size.w, size.h);
  }, [size.w, size.h, initialFocus]);

  const current = view ?? initialView;

  // Permintaan fokus dari luar (mis. memilih kabupaten atau item di daftar)
  useEffect(() => {
    if (!focusRequest) return;
    setView(viewFor(focusRequest.lat, focusRequest.lng, clampZoom(focusRequest.zoom ?? 11)));
  }, [focusRequest]);

  const zoomBy = (dz, ox, oy) => {
    setView((prev) => {
      const v = prev ?? initialView;
      if (!v) return prev;
      const zoom = clampZoom(v.zoom + dz);
      if (zoom === v.zoom) return v;
      const anchorX = ox ?? size.w / 2;
      const anchorY = oy ?? size.h / 2;
      const factor = 2 ** (zoom - v.zoom);
      const worldX = v.cx - size.w / 2 + anchorX;
      const worldY = v.cy - size.h / 2 + anchorY;
      return clampView({ zoom, cx: worldX * factor - anchorX + size.w / 2, cy: worldY * factor - anchorY + size.h / 2 });
    });
  };

  // Scroll mouse untuk zoom (listener non-passive agar halaman tidak ikut tergulir)
  const zoomRef = useRef(zoomBy);
  useEffect(() => {
    zoomRef.current = zoomBy;
  });
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheel.current < 250) return;
      lastWheel.current = now;
      const rect = el.getBoundingClientRect();
      zoomRef.current(e.deltaY < 0 ? 1 : -1, e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // ---------- Geser & pinch ----------
  const onPointerDown = (e) => {
    if (!current || e.target.closest("button, a")) return; // klik penanda/tombol tidak memulai geser
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const g = gesture.current;
    g.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.pointers.size === 1) {
      g.drag = { x: e.clientX, y: e.clientY, cx: current.cx, cy: current.cy, zoom: current.zoom, moved: false };
    } else if (g.pointers.size === 2) {
      const [p1, p2] = [...g.pointers.values()];
      g.pinchDist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      g.drag = null;
    }
  };

  const onPointerMove = (e) => {
    const g = gesture.current;
    if (!g.pointers.has(e.pointerId)) return;
    g.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (g.pointers.size === 2 && g.pinchDist) {
      const [p1, p2] = [...g.pointers.values()];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const ratio = dist / g.pinchDist;
      if (ratio > 1.4 || ratio < 0.7) {
        const rect = containerRef.current.getBoundingClientRect();
        zoomBy(ratio > 1 ? 1 : -1, (p1.x + p2.x) / 2 - rect.left, (p1.y + p2.y) / 2 - rect.top);
        g.pinchDist = dist;
      }
      return;
    }

    const d = g.drag;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
    if (d.moved && current && d.zoom === current.zoom) {
      setView(clampView({ zoom: d.zoom, cx: d.cx - dx, cy: d.cy - dy }));
    }
  };

  const onPointerUp = (e) => {
    const g = gesture.current;
    const d = g.drag;
    g.pointers.delete(e.pointerId);
    if (g.pointers.size < 2) g.pinchDist = 0;
    if (g.pointers.size === 0) {
      // Klik tanpa geser = pilih titik koordinat (mode input) atau tutup popup
      if (d && !d.moved && current) {
        const rect = containerRef.current.getBoundingClientRect();
        const worldX = current.cx - size.w / 2 + (e.clientX - rect.left);
        const worldY = current.cy - size.h / 2 + (e.clientY - rect.top);
        if (onPick) {
          const { lat, lng } = unproject(worldX, worldY, current.zoom);
          onPick({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
        } else {
          select(null);
        }
      }
      g.drag = null;
    }
  };

  const select = (marker) => {
    setLocalSelected(marker?.id ?? null);
    onSelect?.(marker);
  };

  // ---------- Posisi tile & penanda ----------
  const tiles = current ? tilesFor(current.cx, current.cy, current.zoom, size.w, size.h) : [];
  const toScreen = (lat, lng) => {
    const p = project(lat, lng, current.zoom);
    return { left: p.x - (current.cx - size.w / 2), top: p.y - (current.cy - size.h / 2) };
  };
  const visible = (pos) => pos.left > -40 && pos.left < size.w + 40 && pos.top > -40 && pos.top < size.h + 40;

  const placed = current
    ? markers
        .map((m) => ({ m, pos: toScreen(m.latitude, m.longitude) }))
        .filter(({ pos }) => visible(pos))
        // yang terpilih digambar paling akhir agar berada di atas
        .sort((a, b) => (a.m.id === selectedId) - (b.m.id === selectedId))
    : [];
  const selected = placed.find((p) => p.m.id === selectedId);
  const pickPos = current && pick ? toScreen(pick.lat, pick.lng) : null;

  return (
    <div
      ref={containerRef}
      className={cx(
        "relative isolate select-none overflow-hidden rounded-2xl border border-white/10 bg-[#081820]",
        onPick ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing",
        className
      )}
      style={{ touchAction: "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={(e) => {
        if (e.target.closest("button, a")) return;
        const rect = containerRef.current.getBoundingClientRect();
        zoomBy(1, e.clientX - rect.left, e.clientY - rect.top);
      }}
    >
      {/* Lapisan tile (diberi filter gelap agar serasi dengan tema) */}
      <div className="map-tiles pointer-events-none absolute inset-0">
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={t.key}
            src={t.url}
            alt=""
            draggable={false}
            width={256}
            height={256}
            className="absolute max-w-none opacity-0 transition-opacity duration-500"
            style={{ left: t.left, top: t.top, width: 256, height: 256 }}
            onLoad={(e) => (e.currentTarget.style.opacity = "1")}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy/30 via-transparent to-navy/40" />

      {/* Label wilayah administratif (kabupaten/kota) */}
      {current && current.zoom <= 9 &&
        labels.map((l) => {
          const pos = toScreen(l.lat, l.lng);
          if (!visible(pos)) return null;
          return (
            <button
              key={`label-${l.id}`}
              type="button"
              onClick={() => onLabelClick?.(l)}
              className="absolute z-10 -translate-x-1/2 translate-y-3 whitespace-nowrap rounded-full border border-white/10 bg-navy/80 px-2 py-0.5 text-[10px] font-medium text-ink/80 backdrop-blur transition hover:border-accent/50 hover:text-ink"
              style={{ left: pos.left, top: pos.top }}
            >
              {l.nama.replace("Kabupaten ", "")}
              {l.jumlah > 0 && <span className="ml-1 text-accent-hover">{l.jumlah}</span>}
            </button>
          );
        })}

      {/* Penanda kejadian */}
      {placed.map(({ m, pos }) => (
        <Pin key={m.id} m={m} pos={pos} selected={m.id === selectedId} onClick={() => select(m.id === selectedId ? null : m)} />
      ))}

      {/* Titik pilihan saat input koordinat */}
      {pickPos && (
        <div className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full" style={{ left: pickPos.left, top: pickPos.top }}>
          <FiMapPin className="h-9 w-9 animate-drop-in fill-accent/40 text-accent drop-shadow-lg" />
        </div>
      )}

      {/* Popup informasi penanda terpilih */}
      {showPopup && selected && (
        <Popup m={selected.m} pos={selected.pos} width={size.w} href={detailHref(selected.m)} onClose={() => select(null)} />
      )}

      {/* Kontrol zoom */}
      <div className="absolute right-3 top-3 z-30 flex flex-col overflow-hidden glass-strong rounded-xl">
        <button type="button" onClick={() => zoomBy(1)} className="p-2.5 text-ink transition hover:bg-white/10" aria-label="Perbesar">
          <FiPlus className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => zoomBy(-1)} className="border-t border-line p-2.5 text-ink transition hover:bg-white/10" aria-label="Perkecil">
          <FiMinus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setView(fitSulsel(size.w, size.h))}
          className="border-t border-line p-2.5 text-ink transition hover:bg-white/10"
          aria-label="Tampilkan seluruh Sulawesi Selatan"
          title="Seluruh Sulawesi Selatan"
        >
          <FiMaximize className="h-4 w-4" />
        </button>
      </div>

      {showLegend && (
        <div className="absolute bottom-3 left-3 z-30 hidden glass-strong rounded-xl p-3 text-[11px] sm:block">
          <div className="flex gap-3">
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full border border-white/80 bg-muted" /> Banjir</span>
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rotate-45 rounded-[2px] border border-white/80 bg-muted" /> Longsor</span>
          </div>
          <div className="mt-2 flex gap-2.5">
            {Object.entries(RISIKO_HEX).map(([k, c]) => (
              <span key={k} className="flex items-center gap-1 capitalize"><i className="h-2 w-2 rounded-full" style={{ background: c }} />{k}</span>
            ))}
          </div>
          <p className="mt-1.5 text-muted">Berdenyut = aktif · Pudar = selesai</p>
        </div>
      )}

      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-0 right-0 z-30 rounded-tl-md bg-navy/80 px-1.5 py-0.5 text-[10px] text-muted hover:text-ink"
      >
        © OpenStreetMap contributors
      </a>
    </div>
  );
}

function Pin({ m, pos, selected, onClick }) {
  const color = RISIKO_HEX[m.risiko_kode] ?? "#94A3B8";
  const longsor = m.kategori_kode === "longsor";
  const Icon = longsor ? FaMountain : FaWater;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${m.judul} (${m.kategori_nama}, risiko ${m.risiko_nama})`}
      className={cx("group absolute -translate-x-1/2 -translate-y-1/2 animate-marker-in", selected ? "z-20" : "z-10")}
      style={{ left: pos.left, top: pos.top }}
    >
      {m.status === "aktif" && (
        <span className={cx("absolute inset-0 animate-ping opacity-60", longsor ? "rotate-45 rounded-md" : "rounded-full")} style={{ background: color }} />
      )}
      <span
        className={cx(
          "relative flex h-7 w-7 items-center justify-center border-2 shadow-lg shadow-black/40 transition duration-200 group-hover:scale-125",
          longsor ? "rotate-45 rounded-md" : "rounded-full",
          selected ? "scale-125 border-white ring-4 ring-white/30" : "border-white/80",
          m.status === "selesai" && !selected && "opacity-45",
          m.status === "penanganan" && "border-dashed"
        )}
        style={{ background: color }}
      >
        <Icon className={cx("h-3 w-3 text-white drop-shadow", longsor && "-rotate-45")} />
      </span>
    </button>
  );
}

function Popup({ m, pos, width, href, onClose }) {
  const popupWidth = Math.min(280, width - 24);
  const left = Math.min(Math.max(pos.left - popupWidth / 2, 12), width - popupWidth - 12);
  const below = pos.top < 230;
  return (
    <div
      className="animate-pop-in absolute z-40 glass-strong rounded-2xl p-4"
      style={{ left, width: popupWidth, ...(below ? { top: pos.top + 24 } : { bottom: `calc(100% - ${pos.top - 24}px)` }) }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={onClose} className="absolute right-2 top-2 rounded p-1 text-muted hover:bg-white/10 hover:text-ink" aria-label="Tutup">
        <FiX className="h-3.5 w-3.5" />
      </button>
      <div className="flex flex-wrap gap-1.5 pr-6">
        <KategoriBadge kode={m.kategori_kode} nama={m.kategori_nama} />
        <StatusBadge status={m.status} />
      </div>
      <p className="mt-2 text-sm font-semibold leading-snug">{m.judul}</p>
      <p className="mt-1 text-xs text-muted">
        Kec. {m.kecamatan_nama}, {m.kabupaten_nama}
      </p>
      <p className="mt-0.5 text-xs text-muted">{formatWaktu(m.waktu_kejadian)}</p>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <RisikoBadge kode={m.risiko_kode} nama={m.risiko_nama} />
        <Link href={href} className="inline-flex items-center gap-1 text-xs font-medium text-aurora hover:underline">
          Detail <FiArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
