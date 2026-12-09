import Link from "next/link";
import { FiPlus, FiActivity, FiAlertTriangle, FiArrowRight, FiUsers, FiMapPin } from "react-icons/fi";
import { PageHeader, Card, StatTile, KategoriBadge, RisikoBadge, StatusBadge, PeringatanBadge, btn } from "@/components/ui";
import { CountUp, FlashToast } from "@/components/client";
import { MonthlyChart, Donut, BarList } from "@/components/charts";
import { requireUser } from "@/lib/auth";
import { getRingkasanPengguna } from "@/lib/data/pengguna";
import { getAktivitasTerbaru } from "@/lib/data/aktivitas";
import { getRingkasan, getPerBulan, getPerRisiko, getPerKabupaten } from "@/lib/data/stats";
import { getKejadianTerbaru } from "@/lib/data/kejadian";
import { expirePeringatan, getPeringatanAktif } from "@/lib/data/peringatan";
import { formatRelatif, formatWaktu } from "@/lib/format";
import { KATEGORI_HEX, ROLE_LABEL } from "@/lib/constants";

export const metadata = { title: "Ringkasan" };

export default async function DashboardPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(["admin", "petugas"]);
  const isAdmin = user.role === "admin";
  await expirePeringatan();

  const [ringkasan, perBulan, perRisiko, perKabupaten, terbaru, peringatan] = await Promise.all([
    getRingkasan({}),
    getPerBulan({}),
    getPerRisiko({ status: "berjalan" }),
    getPerKabupaten({}, { limit: 8 }),
    getKejadianTerbaru(6),
    getPeringatanAktif({ limit: 5 }),
  ]);

  // Ringkasan khusus wilayah tugas (petugas)
  const tugas = !isAdmin ? await getRingkasan({ kabupaten: user.kabupaten_id }) : null;
  const terbaruTugas = !isAdmin ? await getKejadianTerbaru(5, user.kabupaten_id) : null;

  // Khusus admin: pengguna & aktivitas terbaru
  const pengguna = isAdmin ? await getRingkasanPengguna() : [];
  const aktivitas = isAdmin ? await getAktivitasTerbaru(7) : [];

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow={`${ROLE_LABEL[user.role]}${user.kabupaten_nama ? ` · ${user.kabupaten_nama}` : ""}`}
        title={`Halo, ${user.nama.split(" ")[0]}`}
        description="Ringkasan kondisi kejadian banjir dan tanah longsor di Sulawesi Selatan berdasarkan data terbaru."
        actions={
          <>
            <Link href="/dashboard/kejadian/baru" className={btn.primary}><FiPlus className="h-4 w-4" /> Catat kejadian</Link>
            <Link href="/dashboard/peringatan/baru" className={btn.secondary}><FiAlertTriangle className="h-4 w-4" /> Terbitkan peringatan</Link>
          </>
        }
      />

      {tugas && (
        <Card className="mb-4 flex flex-col gap-4 border-accent/30 bg-gradient-to-r from-accent/10 to-transparent p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <FiMapPin className="h-5 w-5 text-accent-hover" />
            <div>
              <p className="text-xs uppercase tracking-wider text-muted">Wilayah tugas Anda</p>
              <p className="font-display text-xl">{user.kabupaten_nama}</p>
            </div>
          </div>
          <div className="flex gap-6 text-sm">
            <span><b className="font-display text-2xl">{tugas.aktif}</b> <span className="text-muted">aktif</span></span>
            <span><b className="font-display text-2xl">{tugas.penanganan}</b> <span className="text-muted">penanganan</span></span>
            <span><b className="font-display text-2xl">{tugas.total}</b> <span className="text-muted">total</span></span>
          </div>
          <Link href={`/dashboard/kejadian?kabupaten=${user.kabupaten_id}`} className={btn.secondary}>Kelola kejadian wilayah</Link>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatTile label="Total kejadian" value={<CountUp value={ringkasan.total} />} icon={FiActivity} />
        <StatTile label="Banjir" value={<CountUp value={ringkasan.banjir} />} tone="banjir" />
        <StatTile label="Tanah longsor" value={<CountUp value={ringkasan.longsor} />} tone="longsor" />
        <StatTile label="Aktif" value={<CountUp value={ringkasan.aktif} />} tone="accent" />
        <StatTile label="Penanganan" value={<CountUp value={ringkasan.penanganan} />} tone="sedang" />
        <StatTile label="Selesai" value={<CountUp value={ringkasan.selesai} />} tone="muted" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-5 font-display text-lg">Statistik kejadian 12 bulan</h2>
          <MonthlyChart data={perBulan} />
        </Card>
        <Card className="p-6">
          <h2 className="mb-5 font-display text-lg">Risiko kejadian berjalan</h2>
          <Donut items={perRisiko} size={140} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg">{terbaruTugas ? "Kejadian terbaru di wilayah tugas" : "Kejadian terbaru"}</h2>
            <Link href="/dashboard/kejadian" className="text-xs text-muted hover:text-ink">Semua →</Link>
          </div>
          <ul className="divide-y divide-line">
            {(terbaruTugas ?? terbaru).length === 0 && <li className="py-6 text-center text-sm text-muted">Belum ada kejadian.</li>}
            {(terbaruTugas ?? terbaru).map((k) => (
              <li key={k.id}>
                <Link href={`/dashboard/kejadian/${k.id}`} className="-mx-2 flex flex-col gap-2 rounded-lg px-2 py-3 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{k.judul}</p>
                    <p className="text-xs text-muted">{k.kabupaten_nama} · {formatRelatif(k.waktu_kejadian)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <KategoriBadge kode={k.kategori_kode} nama={k.kategori_nama} />
                    <RisikoBadge kode={k.risiko_kode} nama={k.risiko_nama} prefix={false} />
                    <StatusBadge status={k.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <h2 className="mb-5 font-display text-lg">Wilayah terbanyak</h2>
          <BarList
            items={perKabupaten}
            split={[{ key: "banjir", color: KATEGORI_HEX.banjir }, { key: "longsor", color: KATEGORI_HEX.longsor }]}
            hrefFor={(k) => `/dashboard/kejadian?kabupaten=${k.id}`}
          />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg">Peringatan dini berlaku</h2>
            <Link href="/dashboard/peringatan" className="text-xs text-muted hover:text-ink">Kelola →</Link>
          </div>
          {peringatan.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Tidak ada peringatan yang berlaku.</p>
          ) : (
            <ul className="space-y-3">
              {peringatan.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-3 rounded-xl glass-soft px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.judul}</p>
                    <p className="text-xs text-muted">{p.wilayah_nama}</p>
                    <p className="text-[11px] text-muted/70">s.d. {p.berlaku_sampai ? formatWaktu(p.berlaku_sampai) : "diakhiri manual"}</p>
                  </div>
                  <PeringatanBadge kode={p.tingkat_kode} nama={p.tingkat_nama} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {isAdmin ? (
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg">Aktivitas terbaru</h2>
              <Link href="/dashboard/aktivitas" className="text-xs text-muted hover:text-ink">Riwayat lengkap →</Link>
            </div>
            <div className="mb-4 flex flex-wrap gap-2">
              {pengguna.map((p) => (
                <span key={p.role} className="flex items-center gap-1.5 rounded-xl glass-soft px-3 py-1.5 text-xs">
                  <FiUsers className="h-3.5 w-3.5 text-muted" /> {ROLE_LABEL[p.role]}: <b>{p.aktif}</b>
                  <span className="text-muted">/ {p.jumlah}</span>
                </span>
              ))}
            </div>
            <ul className="space-y-3">
              {aktivitas.map((a) => (
                <li key={a.id} className="text-sm">
                  <p className="line-clamp-1"><b>{a.user_nama ?? "Sistem"}</b> <span className="text-muted">— {a.keterangan}</span></p>
                  <p className="text-xs text-muted/70">{formatRelatif(a.created_at)}</p>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <Card className="p-6">
            <h2 className="font-display text-lg">Akses cepat</h2>
            <div className="mt-4 grid gap-2">
              {[
                ["/dashboard/kejadian/baru", "Catat kejadian baru di wilayah tugas"],
                ["/dashboard/risiko", "Perbarui tingkat risiko wilayah"],
                ["/dashboard/peringatan/baru", "Terbitkan peringatan dini"],
                ["/dashboard/peta", "Lihat kejadian di peta"],
                ["/dashboard/laporan", "Buka laporan & statistik"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="group flex items-center justify-between rounded-xl glass-soft px-4 py-3 text-sm transition hover:border-white/25 hover:bg-white/[0.03]">
                  {label} <FiArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-1 group-hover:text-ink" />
                </Link>
              ))}
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
