// Tampilan detail satu kejadian (dipakai halaman publik & dashboard).
import Link from "next/link";
import { FiMapPin, FiClock, FiUser, FiNavigation } from "react-icons/fi";
import MapView from "./MapView";
import { DampakPanel, PenangananList } from "./Lapangan";
import { LihatFoto } from "./Galeri";
import { Card, KategoriBadge, RisikoBadge, StatusBadge, SimulasiBadge, Badge } from "./ui";
import { Timeline, PeringatanCard } from "./shared";
import { formatWaktu, formatAngka, kodeKejadian } from "@/lib/format";
import { AKSES_JALAN, KONDISI_GENANGAN, KONDISI_LONGSOR } from "@/lib/constants";

// kelola { boleh, alasan } hanya di dashboard. manage = panel "Perbarui kejadian".
// Foto tampil di bawah catatannya masing-masing (perkembangan atau penanganan).
export default function KejadianDetail({
  k, riwayat, peringatan, aside, manage, dampak = null, penanganan = [], dokumentasi = [], kelola = null,
  peringatanHref = (p) => `/peringatan/${p.id}`,
}) {
  const detail =
    k.kategori_kode === "banjir"
      ? [
          ["Ketinggian air", k.ketinggian_air_cm != null ? `${formatAngka(k.ketinggian_air_cm)} cm` : null],
          ["Kondisi genangan", KONDISI_GENANGAN[k.kondisi_genangan]],
          ["Luas area terdampak", k.luas_terdampak_ha != null ? `${formatAngka(k.luas_terdampak_ha, 2)} ha` : null],
          ["Jumlah wilayah terdampak", k.jumlah_wilayah_terdampak],
          ["Akses jalan", AKSES_JALAN[k.akses_jalan]],
          ["Dampak terhadap masyarakat", k.dampak_masyarakat],
        ]
      : [
          ["Kondisi longsoran", KONDISI_LONGSOR[k.kondisi_longsoran]],
          ["Material longsoran", k.material],
          ["Luas area terdampak", k.luas_terdampak_ha != null ? `${formatAngka(k.luas_terdampak_ha, 2)} ha` : null],
          ["Akses jalan", AKSES_JALAN[k.akses_jalan]],
          ["Dampak terhadap wilayah sekitar", k.dampak_sekitar],
        ];
  // Foto yang catatannya sudah tidak ada tetap tampil sebagai "Foto lainnya"
  const adaRiwayat = new Set(riwayat.map((r) => r.id));
  const adaPenanganan = new Set(penanganan.map((p) => p.id));
  const lepas = dokumentasi.filter((f) => !adaRiwayat.has(f.riwayat_id) && !adaPenanganan.has(f.penanganan_id));

  // Foto penanganan juga tampil di riwayat, di bawah catatan "Penanganan" yang dibuat bersamanya
  // (dicocokkan lewat waktu dicatat yang sama, atau uraian penanganan di akhir keterangan riwayat)
  const riwayatPenanganan = new Map();
  for (const p of penanganan) {
    const r = riwayat.find(
      (x) =>
        x.jenis === "penanganan" &&
        (new Date(x.created_at).getTime() === new Date(p.created_at).getTime() || x.keterangan?.endsWith(`: ${p.uraian}`))
    );
    if (r) riwayatPenanganan.set(p.id, r.id);
  }
  const fotoRiwayat = dokumentasi.map((f) =>
    !f.riwayat_id && riwayatPenanganan.has(f.penanganan_id) ? { ...f, riwayat_id: riwayatPenanganan.get(f.penanganan_id) } : f
  );

  const marker = {
    id: k.id, latitude: k.latitude, longitude: k.longitude, judul: k.judul, status: k.status,
    kategori_kode: k.kategori_kode, kategori_nama: k.kategori_nama, risiko_kode: k.risiko_kode, risiko_nama: k.risiko_nama,
    kabupaten_nama: k.kabupaten_nama, kecamatan_nama: k.kecamatan_nama, waktu_kejadian: k.waktu_kejadian,
  };

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-white/5 text-muted ring-white/10">{kodeKejadian(k.id)}</Badge>
          <KategoriBadge kode={k.kategori_kode} nama={k.kategori_nama} />
          <RisikoBadge kode={k.risiko_kode} nama={k.risiko_nama} />
          <StatusBadge status={k.status} />
          {k.is_simulasi && <SimulasiBadge />}
          {k.diarsipkan_at && <Badge className="bg-red-500/10 text-red-300 ring-red-500/30">Diarsipkan</Badge>}
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">{k.judul}</h1>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-1.5"><FiMapPin className="h-4 w-4" /> Kec. {k.kecamatan_nama}, {k.kabupaten_nama}</span>
          <span className="flex items-center gap-1.5"><FiClock className="h-4 w-4" /> {formatWaktu(k.waktu_kejadian)}</span>
        </div>
      </div>

      {manage}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <MapView
            markers={[marker]}
            className="h-[320px]"
            initialFocus={{ lat: k.latitude, lng: k.longitude, zoom: 12 }}
            selectedId={null}
            showLegend={false}
            showPopup={false}
          />

          <Card className="p-6">
            <h2 className="font-display text-xl font-semibold">Kondisi</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/85">{k.deskripsi}</p>
            {k.wilayah_terdampak && (
              <div className="mt-5 rounded-2xl glass-soft p-4">
                <p className="text-xs text-muted">Wilayah terdampak</p>
                <p className="mt-1 text-sm">{k.wilayah_terdampak}</p>
              </div>
            )}
            <h3 className="mt-6 text-sm font-medium text-muted">Detail {k.kategori_kode === "banjir" ? "banjir" : "tanah longsor"}</h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {detail.map(([label, value]) => (
                <div key={label} className="rounded-2xl glass-soft px-4 py-3">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-1 text-sm">{value ?? <span className="text-muted">Belum tersedia</span>}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card id="perkembangan" className="scroll-mt-28 p-6">
            <h2 className="mb-5 font-display text-xl font-semibold">Riwayat perkembangan</h2>
            {lepas.length > 0 && (
              <div className="mb-6 rounded-2xl glass-soft p-4">
                <p className="text-sm font-medium">Foto lainnya</p>
                <LihatFoto items={lepas} kelola={kelola} />
              </div>
            )}
            <Timeline items={riwayat} foto={fotoRiwayat} kelola={kelola} />
          </Card>

          <DampakPanel dampak={dampak} kategori={k.kategori_kode} />
          <PenangananList items={penanganan} foto={dokumentasi} kelola={kelola} />
        </div>

        <div className="space-y-6">
          {aside}
          <Card className="p-6">
            <h2 className="font-display text-xl font-semibold">Lokasi</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Provinsi" value="Sulawesi Selatan" />
              <Row label="Kabupaten/kota" value={k.kabupaten_nama} />
              <Row label="Kecamatan" value={k.kecamatan_nama} />
              <Row label="Desa/kelurahan" value={k.desa_kelurahan} />
              <Row label="Alamat" value={k.alamat} />
              <Row label="Koordinat" value={`${k.latitude.toFixed(6)}, ${k.longitude.toFixed(6)}`} />
            </dl>
            <a
              href={`https://www.openstreetmap.org/?mlat=${k.latitude}&mlon=${k.longitude}#map=15/${k.latitude}/${k.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs text-aurora hover:underline"
            >
              <FiNavigation className="h-3.5 w-3.5" /> Buka di OpenStreetMap
            </a>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-xl font-semibold">Pencatatan</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Dicatat oleh" value={<span className="flex items-center gap-1.5"><FiUser className="h-3.5 w-3.5" />{k.pencatat_nama}</span>} />
              <Row label="Dicatat pada" value={formatWaktu(k.created_at)} />
              <Row label="Terakhir diperbarui" value={`${formatWaktu(k.updated_at)}${k.pengubah_nama ? ` · ${k.pengubah_nama}` : ""}`} />
            </dl>
          </Card>

          <div>
            <h2 className="mb-3 font-display text-xl font-semibold">Peringatan di wilayah ini</h2>
            {peringatan.length === 0 ? (
              <Card className="p-5 text-sm text-muted">Tidak ada peringatan dini yang berlaku untuk {k.kabupaten_nama}.</Card>
            ) : (
              <div className="space-y-3">
                {peringatan.map((p) => <PeringatanCard key={p.id} p={p} href={peringatanHref(p)} />)}
              </div>
            )}
            <Link href={`/peringatan?kabupaten=${k.kabupaten_id}`} className="mt-3 inline-block text-xs text-muted hover:text-ink">
              Riwayat peringatan {k.kabupaten_nama} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right">{value || <span className="text-muted">-</span>}</dd>
    </div>
  );
}