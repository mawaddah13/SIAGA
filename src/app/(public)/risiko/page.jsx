import Link from "next/link";
import { FiBell, FiInfo } from "react-icons/fi";
import { PageHeader, Card, RisikoBadge, btn, cx, FilterField } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getRisikoWilayah, getRiwayatRisikoWilayah } from "@/lib/data/stats";
import { getKabupatenList, getTingkatRisikoList } from "@/lib/data/referensi";
import { DASAR_PENILAIAN_WILAYAH } from "@/lib/risiko";
import { formatTanggal, formatWaktu } from "@/lib/format";
import { getIdPantauan } from "@/lib/data/pengguna";
import { togglePantauan } from "@/actions/akun";
import Select from "@/components/Select";
import { FilterPanel } from "@/components/Kontrol";
import { DaftarKartu, KartuData, Inisial } from "@/components/KartuData";

const URUTAN = { rendah: 1, sedang: 2, tinggi: 3, ekstrem: 4 };

// Risiko tertinggi dari banjir dan longsor, untuk badge kartu
function risikoTertinggi(k) {
  return [k.banjir, k.longsor].filter((r) => r?.risiko_kode).sort((a, b) => URUTAN[b.risiko_kode] - URUTAN[a.risiko_kode])[0] ?? null;
}

function infoRisiko(r) {
  if (!r?.updated_at) return null;
  return `${formatTanggal(r.updated_at)}${r.pengubah_nama ? ` · ${r.pengubah_nama}` : ""}`;
}

export const metadata = { title: "Informasi Tingkat Risiko" };

export default async function RisikoPage({ searchParams }) {
  const sp = await searchParams;
  const kabupatenId = /^\d+$/.test(sp.kabupaten ?? "") ? Number(sp.kabupaten) : null;
  const tingkatFilter = ["rendah", "sedang", "tinggi", "ekstrem"].includes(sp.tingkat) ? sp.tingkat : null;
  const user = await getCurrentUser();

  const [rows, kabupaten, tingkat, riwayat] = await Promise.all([
    getRisikoWilayah({ kabupatenId }),
    getKabupatenList(),
    getTingkatRisikoList(),
    getRiwayatRisikoWilayah(8),
  ]);

  const pantauan = user?.role === "masyarakat" ? await getIdPantauan(user.id) : [];

  // Satu baris per kabupaten berisi risiko banjir & longsor
  const byKab = new Map();
  for (const r of rows) {
    if (!byKab.has(r.kabupaten_id)) byKab.set(r.kabupaten_id, { id: r.kabupaten_id, nama: r.kabupaten_nama });
    byKab.get(r.kabupaten_id)[r.kategori_kode] = r;
  }
  let list = [...byKab.values()];
  if (tingkatFilter) list = list.filter((k) => k.banjir?.risiko_kode === tingkatFilter || k.longsor?.risiko_kode === tingkatFilter);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Penilaian risiko per wilayah"
        title="Informasi Tingkat Risiko"
        description="Tingkat risiko banjir dan tanah longsor untuk setiap kabupaten/kota, lengkap dengan alasan penilaian dan waktu pembaruan."
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <p className="flex items-center gap-2 text-sm font-medium"><FiInfo className="h-4 w-4 text-accent-hover" /> Dasar penilaian (simulasi)</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            {DASAR_PENILAIAN_WILAYAH.map((d) => <li key={d}>{d}</li>)}
          </ul>
          <p className="mt-3 text-xs text-muted">Penilaian ini menggunakan aturan sederhana untuk keperluan sistem dan <b>bukan penilaian resmi</b> BNPB/BPBD.</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium">Keterangan tingkat risiko</p>
          <ul className="mt-3 space-y-2.5">
            {tingkat.map((t) => (
              <li key={t.kode} className="flex items-start gap-3 text-xs text-muted">
                <RisikoBadge kode={t.kode} nama={t.nama} prefix={false} /> <span>{t.keterangan}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <FilterPanel action="/risiko" resetHref="/risiko" aktif={[kabupatenId, tingkatFilter].filter(Boolean).length} kolom={2}>
        <FilterField label="Kabupaten / kota">
          <Select name="kabupaten" defaultValue={kabupatenId ?? ""} aria-label="Wilayah">
            <option value="">Semua kabupaten/kota</option>
            {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </Select>
        </FilterField>
        <FilterField label="Tingkat risiko">
          <Select name="tingkat" defaultValue={tingkatFilter ?? ""} aria-label="Tingkat risiko">
            <option value="">Semua tingkat</option>
            {tingkat.map((t) => <option key={t.kode} value={t.kode}>{t.nama}</option>)}
          </Select>
        </FilterField>
      </FilterPanel>

      <DaftarKartu>
        {list.length === 0 && <Card className="p-6 text-center text-sm text-muted">Tidak ada wilayah yang cocok dengan filter.</Card>}
        {list.map((k) => {
          const tertinggi = risikoTertinggi(k);
          const berjalan = (k.banjir?.jumlah_berjalan ?? 0) + (k.longsor?.jumlah_berjalan ?? 0);
          const dipantau = pantauan.includes(k.id);
          return (
            <KartuData
              key={k.id}
              avatar={<Inisial nama={k.nama} />}
              judul={k.nama}
              sub={`${berjalan} kejadian berjalan`}
              badge={<RisikoBadge kode={tertinggi?.risiko_kode} nama={tertinggi?.risiko_nama} prefix={false} />}
              detail={[
                ["Risiko banjir", <RisikoBadge key="b" kode={k.banjir?.risiko_kode} nama={k.banjir?.risiko_nama} prefix={false} />],
                ["Risiko longsor", <RisikoBadge key="l" kode={k.longsor?.risiko_kode} nama={k.longsor?.risiko_nama} prefix={false} />],
                ["Alasan risiko banjir", k.banjir?.faktor, "penuh"],
                ["Alasan risiko longsor", k.longsor?.faktor, "penuh"],
                ["Banjir diperbarui", infoRisiko(k.banjir)],
                ["Longsor diperbarui", infoRisiko(k.longsor)],
              ]}
              aksi={
                <>
                  <Link href={`/kejadian?kabupaten=${k.id}&status=berjalan`} className={btn.small}>Lihat kejadian</Link>
                  <Link href={`/peta?kabupaten=${k.id}`} className={btn.small}>Peta</Link>
                  {user?.role === "masyarakat" && (
                    <form action={togglePantauan}>
                      <input type="hidden" name="kabupaten_id" value={k.id} />
                      <input type="hidden" name="kembali" value="/risiko" />
                      <button className={cx(btn.small, dipantau && "border-accent/40 text-accent-hover")}>
                        <FiBell className="h-3 w-3" /> {dipantau ? "Dipantau" : "Pantau"}
                      </button>
                    </form>
                  )}
                </>
              }
            />
          );
        })}
      </DaftarKartu>

      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b border-line bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Wilayah</th>
                <th className="px-4 py-3 font-medium">Banjir</th>
                <th className="px-4 py-3 font-medium">Tanah longsor</th>
                <th className="px-4 py-3 font-medium">Kejadian berjalan</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">Tidak ada wilayah yang cocok dengan filter.</td></tr>
              )}
              {list.map((k) => (
                <tr key={k.id} className="align-top transition hover:bg-white/[0.03]">
                  <td className="px-4 py-4 font-medium">{k.nama}</td>
                  {["banjir", "longsor"].map((jenis) => {
                    const r = k[jenis];
                    return (
                      <td key={jenis} className="max-w-xs px-4 py-4">
                        <RisikoBadge kode={r?.risiko_kode} nama={r?.risiko_nama} prefix={false} />
                        {r?.faktor && <p className="mt-2 text-xs text-muted">{r.faktor}</p>}
                        {r?.updated_at && <p className="mt-1 text-[11px] text-muted/70">Diperbarui {infoRisiko(r)}</p>}
                      </td>
                    );
                  })}
                  <td className="px-4 py-4 text-muted">
                    <Link href={`/kejadian?kabupaten=${k.id}&status=berjalan`} className="hover:text-ink">
                      {(k.banjir?.jumlah_berjalan ?? 0) + (k.longsor?.jumlah_berjalan ?? 0)} kejadian
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/peta?kabupaten=${k.id}`} className={btn.small}>Peta</Link>
                      {user?.role === "masyarakat" && (
                        <form action={togglePantauan}>
                          <input type="hidden" name="kabupaten_id" value={k.id} />
                          <input type="hidden" name="kembali" value="/risiko" />
                          <button className={cx(btn.small, pantauan.includes(k.id) && "border-accent/40 text-accent-hover")} title="Pantau wilayah">
                            <FiBell className="h-3 w-3" /> {pantauan.includes(k.id) ? "Dipantau" : "Pantau"}
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl">Riwayat perubahan tingkat risiko</h2>
        <Card className="divide-y divide-line">
          {riwayat.length === 0 && <p className="p-5 text-sm text-muted">Belum ada riwayat.</p>}
          {riwayat.map((h) => (
            <div key={h.id} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm">
                  <b>{h.kategori_nama}</b> · {h.kabupaten_nama}: {h.tingkat_lama ? `${h.tingkat_lama} → ` : ""}
                  <RisikoBadge kode={h.tingkat_baru_kode} nama={h.tingkat_baru} prefix={false} />
                </p>
                <p className="mt-1 text-xs text-muted">{h.faktor}</p>
              </div>
              <p className="shrink-0 text-xs text-muted">{formatWaktu(h.created_at)}{h.user_nama ? ` · ${h.user_nama}` : ""}</p>
            </div>
          ))}
        </Card>
      </section>
    </main>
  );
}