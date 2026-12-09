import { FiDownload, FiTrendingUp, FiTrendingDown, FiMinus, FiAlertTriangle } from "react-icons/fi";
import { PageHeader, Card, PeringatanBadge, KategoriBadge, PeringatanStatusBadge, inputCls, btn, cx, FilterField } from "@/components/ui";
import { PrintButton } from "@/components/client";
import StatistikPanel from "@/components/StatistikPanel";
import { requireUser } from "@/lib/auth";
import {
  getRingkasan, getPerBulan, getPerRisiko, getPerStatus, getPerKabupaten, getPerKecamatan, getPerbandinganPeriode,
} from "@/lib/data/stats";
import { getPeringatanDalamPeriode } from "@/lib/data/peringatan";
import { getKabupatenList } from "@/lib/data/referensi";
import { parseKejadianFilters, toQueryString } from "@/lib/filters";
import { formatTanggal, formatWaktu, hariIniWita } from "@/lib/format";
import Select from "@/components/Select";
import { FilterPanel } from "@/components/Kontrol";
import { DaftarKartu, KartuData, IkonBulat } from "@/components/KartuData";

const WARNA_TINGKAT = {
  waspada: "bg-warn-waspada/15 text-warn-waspada",
  siaga: "bg-warn-siaga/15 text-warn-siaga",
  awas: "bg-warn-awas/15 text-warn-awas",
};

export const metadata = { title: "Laporan & Statistik" };

export default async function LaporanPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(["admin", "petugas"]);
  const f = parseKejadianFilters(sp);
  // Default periode: 1 Januari tahun ini sampai hari ini
  const today = hariIniWita();
  const filters = {
    kategori: f.kategori,
    kabupaten: f.kabupaten,
    status: f.status,
    dari: f.dari ?? `${today.slice(0, 4)}-01-01`,
    sampai: f.sampai ?? today,
  };
  const filterSp = Object.fromEntries(Object.entries(filters).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));

  const [ringkasan, perBulan, perRisiko, perStatus, perKabupaten, perKecamatan, perbandingan, peringatan, kabupaten] = await Promise.all([
    getRingkasan(filters),
    getPerBulan(filters),
    getPerRisiko(filters),
    getPerStatus(filters),
    getPerKabupaten(filters, { limit: 24 }),
    getPerKecamatan(filters, { limit: 15 }),
    getPerbandinganPeriode(filters),
    getPeringatanDalamPeriode(filters),
    getKabupatenList(),
  ]);
  const namaWilayah = kabupaten.find((k) => k.id === filters.kabupaten)?.nama ?? "Seluruh Sulawesi Selatan";

  return (
    <div className="print-area">
      <PageHeader
        eyebrow="Laporan"
        title="Laporan & Statistik"
        description={`${namaWilayah} · ${formatTanggal(filters.dari)} – ${formatTanggal(filters.sampai)}${filters.kategori ? ` · ${filters.kategori === "banjir" ? "Banjir" : "Tanah longsor"}` : ""}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <a href={`/dashboard/laporan/export${toQueryString(filterSp, { jenis: "ringkasan" })}`} className={btn.secondary}><FiDownload className="h-4 w-4" /> Ringkasan CSV</a>
            <a href={`/dashboard/laporan/export${toQueryString(filterSp, { jenis: "kejadian" })}`} className={btn.secondary}><FiDownload className="h-4 w-4" /> Data kejadian CSV</a>
            <PrintButton />
          </div>
        }
      />
      <FilterPanel action="/dashboard/laporan" resetHref="/dashboard/laporan" aktif={[filters.kategori, filters.kabupaten, filters.status].filter(Boolean).length} kolom={5} className="print:hidden">
        <FilterField label="Dari tanggal" htmlFor="l-dari">
          <input id="l-dari" type="date" name="dari" defaultValue={filters.dari} className={inputCls} />
        </FilterField>
        <FilterField label="Sampai tanggal" htmlFor="l-sampai">
          <input id="l-sampai" type="date" name="sampai" defaultValue={filters.sampai} className={inputCls} />
        </FilterField>
        <FilterField label="Jenis bencana">
          <Select name="kategori" defaultValue={filters.kategori ?? ""} aria-label="Jenis bencana">
            <option value="">Semua jenis</option>
            <option value="banjir">Banjir</option>
            <option value="longsor">Tanah longsor</option>
          </Select>
        </FilterField>
        <FilterField label="Kabupaten / kota">
          <Select name="kabupaten" defaultValue={filters.kabupaten ?? ""} aria-label="Wilayah">
            <option value="">Semua kabupaten/kota</option>
            {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </Select>
        </FilterField>
        <FilterField label="Status">
          <Select name="status" defaultValue={filters.status ?? ""} aria-label="Status">
            <option value="">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="penanganan">Dalam penanganan</option>
            <option value="selesai">Selesai</option>
          </Select>
        </FilterField>
      </FilterPanel>

      {perbandingan && (
        <Card className="mb-4 p-5">
          <h2 className="font-display text-lg">Perbandingan periode</h2>
          <p className="mt-1 text-xs text-muted">
            Periode ini ({perbandingan.hari} hari) dibandingkan periode sebelumnya ({formatTanggal(perbandingan.prevDari)} – {formatTanggal(perbandingan.prevSampai)}).
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[["total", "Total"], ["banjir", "Banjir"], ["longsor", "Tanah longsor"], ["selesai", "Selesai"]].map(([key, label]) => (
              <Perbandingan key={key} label={label} now={perbandingan.sekarang[key]} prev={perbandingan.sebelum[key]} />
            ))}
          </div>
        </Card>
      )}

      {ringkasan.total === 0 ? (
        <Card className="p-10 text-center text-sm text-muted">Tidak ada kejadian pada filter ini.</Card>
      ) : (
        <StatistikPanel
          ringkasan={ringkasan}
          perBulan={perBulan}
          perRisiko={perRisiko}
          perStatus={perStatus}
          perKabupaten={perKabupaten}
          perKecamatan={perKecamatan}
          filterSp={filterSp}
          kejadianBase="/dashboard/kejadian"
        />
      )}

      <Card className="mt-4 overflow-hidden">
        <h2 className="px-6 pt-6 font-display text-lg">Riwayat peringatan dini dalam periode</h2>
        <DaftarKartu className="mt-4 px-4 pb-4">
          {peringatan.length === 0 && <p className="py-6 text-center text-sm text-muted">Tidak ada peringatan pada periode ini.</p>}
          {peringatan.map((p) => (
            <KartuData
              key={p.id}
              avatar={
                <IkonBulat className={WARNA_TINGKAT[p.tingkat_kode]}>
                  <FiAlertTriangle className="h-4 w-4" />
                </IkonBulat>
              }
              judul={p.judul}
              sub={formatWaktu(p.waktu_terbit)}
              badge={<PeringatanStatusBadge status={p.status} />}
              detail={[
                ["Tingkat", <PeringatanBadge key="t" kode={p.tingkat_kode} nama={p.tingkat_nama} />],
                ["Jenis", <KategoriBadge key="k" kode={p.kategori_kode} nama={p.kategori_nama} />],
                ["Wilayah", p.wilayah_nama, "penuh"],
              ]}
            />
          ))}
        </DaftarKartu>
        <div className="mt-4 hidden overflow-x-auto md:block print:block">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-y border-line bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Peringatan</th>
                <th className="px-4 py-3 font-medium">Wilayah</th>
                <th className="px-4 py-3 font-medium">Terbit</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {peringatan.length === 0 && <tr><td colSpan={4} className="px-6 py-8 text-center text-muted">Tidak ada peringatan pada periode ini.</td></tr>}
              {peringatan.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-3">
                    <div className="flex gap-1.5"><PeringatanBadge kode={p.tingkat_kode} nama={p.tingkat_nama} /><KategoriBadge kode={p.kategori_kode} nama={p.kategori_nama} /></div>
                    <p className="mt-1">{p.judul}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{p.wilayah_nama}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{formatWaktu(p.waktu_terbit)}</td>
                  <td className="px-4 py-3"><PeringatanStatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-4 text-xs text-muted">Dicetak oleh {user.nama} · Data simulasi ditandai di database (is_simulasi) dan bukan laporan resmi.</p>
    </div>
  );
}

function Perbandingan({ label, now, prev }) {
  const diff = now - prev;
  const Icon = diff > 0 ? FiTrendingUp : diff < 0 ? FiTrendingDown : FiMinus;
  return (
    <div className="rounded-xl glass-soft p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold">{now}</p>
      <p className={cx("mt-1 flex items-center gap-1 text-xs", diff > 0 ? "text-accent-hover" : diff < 0 ? "text-risk-rendah" : "text-muted")}>
        <Icon className="h-3.5 w-3.5" /> {diff > 0 ? "+" : ""}{diff} dari {prev}
      </p>
    </div>
  );
}