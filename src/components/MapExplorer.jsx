"use client";
// Halaman peta lengkap: filter + daftar kejadian + peta. Data penanda berasal dari database
// (dikirim oleh Server Component), lalu difilter langsung di browser agar responsif.
import { useMemo, useState } from "react";
import Link from "next/link";
import { FiFilter, FiEye, FiEyeOff, FiList, FiMap, FiBell } from "react-icons/fi";
import MapView from "./MapView";
import { KategoriBadge, RisikoBadge, StatusBadge, inputCls, btn, cx, EmptyState } from "./ui";
import { formatRelatif } from "@/lib/format";
import { togglePantauan } from "@/actions/akun";
import Select from "@/components/Select";

const PERIODE = {
  semua: { label: "Semua waktu", days: null },
  "7": { label: "7 hari terakhir", days: 7 },
  "30": { label: "30 hari terakhir", days: 30 },
  "365": { label: "12 bulan terakhir", days: 365 },
};

export default function MapExplorer({ markers, kabupaten, initial = {}, viewer = null, detailBase = "/kejadian" }) {
  const [filters, setFilters] = useState({
    kabupaten: initial.kabupaten ?? "",
    kategori: initial.kategori ?? "",
    risiko: initial.risiko ?? "",
    status: initial.status ?? "berjalan",
    periode: initial.periode ?? "semua",
  });
  const [selectedId, setSelectedId] = useState(null);
  const [showLabels, setShowLabels] = useState(true);
  const [mobileView, setMobileView] = useState("peta");
  const kabMap = useMemo(() => new Map(kabupaten.map((k) => [String(k.id), k])), [kabupaten]);
  const selectedKab = kabMap.get(String(filters.kabupaten));
  const [focusRequest, setFocusRequest] = useState(null);
  const initialFocus = useMemo(
    () => (selectedKab ? { lat: selectedKab.latitude, lng: selectedKab.longitude, zoom: 9 } : null),
    // hanya untuk tampilan pertama
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const filtered = useMemo(() => {
    const now = Date.now();
    const days = PERIODE[filters.periode]?.days;
    return markers.filter((m) => {
      if (filters.kabupaten && String(m.kabupaten_id) !== String(filters.kabupaten)) return false;
      if (filters.kategori && m.kategori_kode !== filters.kategori) return false;
      if (filters.risiko && m.risiko_kode !== filters.risiko) return false;
      if (filters.status === "berjalan" && m.status === "selesai") return false;
      if (filters.status && filters.status !== "berjalan" && filters.status !== "semua" && m.status !== filters.status) return false;
      if (days && now - new Date(m.waktu_kejadian).getTime() > days * 86400000) return false;
      return true;
    });
  }, [markers, filters]);

  // Label wilayah: jumlah kejadian (sesuai filter) per kabupaten
  const labels = useMemo(() => {
    if (!showLabels) return [];
    const count = new Map();
    for (const m of filtered) count.set(m.kabupaten_id, (count.get(m.kabupaten_id) ?? 0) + 1);
    return kabupaten.map((k) => ({ id: k.id, nama: k.nama, lat: k.latitude, lng: k.longitude, jumlah: count.get(k.id) ?? 0 }));
  }, [filtered, kabupaten, showLabels]);

  const update = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setSelectedId(null);
    if (key === "kabupaten") {
      const k = kabMap.get(String(value));
      setFocusRequest(k ? { lat: k.latitude, lng: k.longitude, zoom: 9, key: Date.now() } : { lat: -4.15, lng: 120.0, zoom: 7, key: Date.now() });
    }
  };

  const focusMarker = (m) => {
    setSelectedId(m.id);
    setFocusRequest({ lat: m.latitude, lng: m.longitude, zoom: 11, key: Date.now() });
    setMobileView("peta");
  };

  const banjir = filtered.filter((m) => m.kategori_kode === "banjir").length;
  const isWatched = viewer?.role === "masyarakat" && selectedKab && viewer.pantauan.includes(selectedKab.id);

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      {/* Panel filter & daftar */}
      <aside className={cx("flex min-h-0 flex-col gap-4 lg:h-[calc(100dvh-170px)]", mobileView === "peta" && "max-lg:hidden")}>
        <div className="glass rounded-2xl p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <FiFilter className="h-3.5 w-3.5" /> Filter peta
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <Select aria-label="Kabupaten/kota" className={cx(inputCls, "col-span-2")} value={filters.kabupaten} onChange={(e) => update("kabupaten", e.target.value)}>
              <option value="">Semua kabupaten/kota</option>
              {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </Select>
            <Select aria-label="Jenis bencana" className={inputCls} value={filters.kategori} onChange={(e) => update("kategori", e.target.value)}>
              <option value="">Semua jenis</option>
              <option value="banjir">Banjir</option>
              <option value="longsor">Tanah longsor</option>
            </Select>
            <Select aria-label="Tingkat risiko" className={inputCls} value={filters.risiko} onChange={(e) => update("risiko", e.target.value)}>
              <option value="">Semua risiko</option>
              <option value="rendah">Rendah</option>
              <option value="sedang">Sedang</option>
              <option value="tinggi">Tinggi</option>
              <option value="ekstrem">Ekstrem</option>
            </Select>
            <Select aria-label="Status" className={inputCls} value={filters.status} onChange={(e) => update("status", e.target.value)}>
              <option value="berjalan">Belum selesai</option>
              <option value="aktif">Aktif</option>
              <option value="penanganan">Dalam penanganan</option>
              <option value="selesai">Selesai</option>
              <option value="semua">Semua status</option>
            </Select>
            <Select aria-label="Periode" className={inputCls} value={filters.periode} onChange={(e) => update("periode", e.target.value)}>
              {Object.entries(PERIODE).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
            </Select>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-muted">
            <span>
              <b className="text-ink">{filtered.length}</b> titik · <span className="text-banjir">{banjir} banjir</span> ·{" "}
              <span className="text-longsor">{filtered.length - banjir} longsor</span>
            </span>
            <button type="button" className="flex items-center gap-1 hover:text-ink" onClick={() => setShowLabels((s) => !s)}>
              {showLabels ? <FiEyeOff className="h-3.5 w-3.5" /> : <FiEye className="h-3.5 w-3.5" />} Label wilayah
            </button>
          </div>

          {selectedKab && (
            <div className="animate-fade-in mt-3 rounded-xl glass-soft p-3 text-xs">
              <p className="font-medium text-ink">{selectedKab.nama}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href={`/kejadian?kabupaten=${selectedKab.id}`} className={btn.small}>Daftar kejadian</Link>
                <Link href={`/risiko?kabupaten=${selectedKab.id}`} className={btn.small}>Tingkat risiko</Link>
                {viewer?.role === "masyarakat" ? (
                  <form action={togglePantauan}>
                    <input type="hidden" name="kabupaten_id" value={selectedKab.id} />
                    <input type="hidden" name="kembali" value={`/peta?kabupaten=${selectedKab.id}`} />
                    <button className={cx(btn.small, isWatched && "border-accent/40 text-accent-hover")}>
                      <FiBell className="h-3 w-3" /> {isWatched ? "Berhenti memantau" : "Pantau wilayah ini"}
                    </button>
                  </form>
                ) : !viewer ? (
                  <Link href={`/login?next=${encodeURIComponent(`/peta?kabupaten=${selectedKab.id}`)}`} className={btn.small}>
                    <FiBell className="h-3 w-3" /> Masuk untuk memantau
                  </Link>
                ) : null}
              </div>
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto glass rounded-2xl">
          {filtered.length === 0 ? (
            <EmptyState title="Tidak ada kejadian" description="Tidak ada titik kejadian yang cocok dengan filter. Coba ubah filter." />
          ) : (
            <ul className="divide-y divide-line">
              {filtered.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => focusMarker(m)}
                    className={cx("w-full px-4 py-3 text-left transition hover:bg-white/5", selectedId === m.id && "bg-white/[0.07] shadow-[inset_3px_0_0_var(--color-accent)]")}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <KategoriBadge kode={m.kategori_kode} nama={m.kategori_nama} />
                      <RisikoBadge kode={m.risiko_kode} nama={m.risiko_nama} prefix={false} />
                      <StatusBadge status={m.status} />
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm font-medium">{m.judul}</p>
                    <p className="mt-0.5 text-xs text-muted" suppressHydrationWarning>
                      {m.kabupaten_nama} · {formatRelatif(m.waktu_kejadian)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <div className={cx(mobileView === "daftar" && "max-lg:hidden")}>
        <MapView
          markers={filtered}
          className="h-[calc(100dvh-190px)] min-h-[420px] lg:h-[calc(100dvh-170px)]"
          initialFocus={initialFocus}
          focusRequest={focusRequest}
          selectedId={selectedId}
          onSelect={(m) => setSelectedId(m?.id ?? null)}
          labels={labels}
          onLabelClick={(l) => update("kabupaten", String(l.id))}
          detailHref={(m) => `${detailBase}/${m.id}`}
        />
      </div>

      {/* Tombol beralih peta/daftar di layar kecil */}
      <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center lg:hidden">
        <div className="flex overflow-hidden glass-strong rounded-full">
          <button type="button" onClick={() => setMobileView("peta")} className={cx("flex items-center gap-1.5 px-4 py-2 text-sm", mobileView === "peta" && "bg-aurora text-navy")}>
            <FiMap className="h-4 w-4" /> Peta
          </button>
          <button type="button" onClick={() => setMobileView("daftar")} className={cx("flex items-center gap-1.5 px-4 py-2 text-sm", mobileView === "daftar" && "bg-aurora text-navy")}>
            <FiList className="h-4 w-4" /> Daftar & filter
          </button>
        </div>
      </div>
    </div>
  );
}
