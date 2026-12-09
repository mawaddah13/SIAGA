import Link from "next/link";
import { FiEdit2, FiZap, FiInfo, FiChevronDown, FiMapPin } from "react-icons/fi";
import { PageHeader, Card, RisikoBadge, FilterField, btn, cx } from "@/components/ui";
import { FlashToast } from "@/components/client";
import { FilterPanel, Locked } from "@/components/Kontrol";
import Select from "@/components/Select";
import RisikoForm from "@/components/forms/RisikoForm";
import ModalForm from "@/components/ModalForm";
import { requireUser, canManageKabupaten } from "@/lib/auth";
import { alasanKelolaWilayah } from "@/lib/izin";
import { getRisikoWilayah } from "@/lib/data/stats";
import { getTingkatRisikoList, getKabupatenList } from "@/lib/data/referensi";
import { saranRisikoWilayah, DASAR_PENILAIAN_WILAYAH } from "@/lib/risiko";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Tingkat Risiko" };

export default async function DashboardRisikoPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(["admin", "petugas"]);
  const kategori = ["banjir", "longsor"].includes(sp.kategori) ? sp.kategori : null;
  const kabupatenId = Number(sp.kabupaten) || null;
  const tingkat = typeof sp.tingkat === "string" && sp.tingkat ? sp.tingkat : null;
  const hanyaTugas = user.role === "petugas" && sp.tugas === "1";

  const [semua, risikoList, kabupatenList] = await Promise.all([
    getRisikoWilayah({ kategori, kabupatenId: hanyaTugas ? user.kabupaten_id : kabupatenId }),
    getTingkatRisikoList(),
    getKabupatenList(),
  ]);
  const rows = tingkat ? semua.filter((r) => r.risiko_kode === tingkat) : semua;

  // Kelompokkan per kabupaten; wilayah tugas petugas tampil paling atas
  const grup = [];
  for (const r of rows) {
    let g = grup.find((x) => x.kabupaten_id === r.kabupaten_id);
    if (!g) grup.push((g = { kabupaten_id: r.kabupaten_id, kabupaten_nama: r.kabupaten_nama, items: [] }));
    g.items.push(r);
  }
  grup.sort((a, b) => (b.kabupaten_id === user.kabupaten_id) - (a.kabupaten_id === user.kabupaten_id));

  const [editKab, editKat] = typeof sp.edit === "string" ? sp.edit.split("-") : [];
  const editRow = semua.find((r) => String(r.kabupaten_id) === editKab && r.kategori_kode === editKat);
  const bolehEdit = editRow && canManageKabupaten(user, editRow.kabupaten_id);
  const qs = (extra) => {
    const p = new URLSearchParams();
    if (kategori) p.set("kategori", kategori);
    if (kabupatenId) p.set("kabupaten", kabupatenId);
    if (tingkat) p.set("tingkat", tingkat);
    if (hanyaTugas) p.set("tugas", "1");
    Object.entries(extra).forEach(([k, v]) => p.set(k, v));
    return `?${p.toString()}`;
  };

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow="Informasi tingkat risiko"
        title="Tingkat Risiko Wilayah"
        description="Penilaian risiko banjir dan tanah longsor per kabupaten/kota. Saran sistem dihitung otomatis dari data kejadian sebagai bahan pertimbangan, bukan penilaian resmi."
      />

      <details className="glass group mb-6 rounded-2xl">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm">
          <span className="flex items-center gap-2 font-medium"><FiInfo className="h-4 w-4 text-aurora" /> Cara sistem menghitung saran tingkat risiko</span>
          <FiChevronDown className="h-4 w-4 text-muted transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <ul className="space-y-1.5 border-t border-white/10 px-5 py-4 text-sm text-muted">
          {DASAR_PENILAIAN_WILAYAH.map((d) => <li key={d} className="flex gap-2"><span className="text-aurora">–</span>{d}</li>)}
        </ul>
      </details>

      <FilterPanel action="/dashboard/risiko" resetHref="/dashboard/risiko" aktif={[kategori, kabupatenId, tingkat, hanyaTugas].filter(Boolean).length} kolom={user.role === "petugas" ? 4 : 3}>
        <FilterField label="Jenis bencana">
          <Select name="kategori" defaultValue={kategori ?? ""} aria-label="Jenis bencana">
            <option value="">Banjir & tanah longsor</option>
            <option value="banjir">Banjir</option>
            <option value="longsor">Tanah longsor</option>
          </Select>
        </FilterField>
        <FilterField label="Kabupaten / kota">
          <Select name="kabupaten" defaultValue={kabupatenId ?? ""} aria-label="Wilayah">
            <option value="">Semua kabupaten/kota</option>
            {kabupatenList.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </Select>
        </FilterField>
        <FilterField label="Tingkat saat ini">
          <Select name="tingkat" defaultValue={tingkat ?? ""} aria-label="Tingkat risiko">
            <option value="">Semua tingkat</option>
            {risikoList.map((t) => <option key={t.kode} value={t.kode}>{t.nama}</option>)}
          </Select>
        </FilterField>
        {user.role === "petugas" && (
          <FilterField label="Cakupan">
            <label className="flex h-[42px] cursor-pointer items-center gap-2.5 rounded-xl glass-soft px-3.5 text-sm text-ink/85 transition hover:bg-white/[0.07]">
              <input type="checkbox" name="tugas" value="1" defaultChecked={hanyaTugas} className="h-4 w-4 accent-aurora" /> Hanya wilayah tugas saya
            </label>
          </FilterField>
        )}
      </FilterPanel>

      {bolehEdit && (
        <ModalForm
          key={`${editRow.kabupaten_id}-${editRow.kategori_kode}`}
          judul={`Risiko ${editRow.kategori_nama.toLowerCase()}`}
          keterangan={editRow.kabupaten_nama}
          tutupHref={`/dashboard/risiko${qs({})}`}
          lebar="max-w-2xl"
        >
          <RisikoForm
            row={editRow}
            risikoList={risikoList}
            saran={saranRisikoWilayah(editRow.jumlah_12_bulan, editRow.risiko_aktif_urutan)}
            batalHref={`/dashboard/risiko${qs({})}`}
          />
        </ModalForm>
      )}

      {grup.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted">Tidak ada wilayah yang cocok dengan filter.</Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {grup.map((g, i) => {
            const milikSaya = user.role === "petugas" && g.kabupaten_id === user.kabupaten_id;
            return (
              <Card key={g.kabupaten_id} reveal={i % 6} className={cx("p-5", milikSaya && "ring-1 ring-aurora/30")}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold">{g.kabupaten_nama}</h2>
                  {milikSaya && (
                    <span className="flex items-center gap-1.5 rounded-full border border-aurora/30 bg-aurora/10 px-2.5 py-1 text-[11px] text-aurora">
                      <FiMapPin className="h-3 w-3" /> Wilayah tugas Anda
                    </span>
                  )}
                </div>
                <div className={cx("grid gap-3", g.items.length > 1 && "sm:grid-cols-2")}>
                  {g.items.map((r) => {
                    const saran = saranRisikoWilayah(r.jumlah_12_bulan, r.risiko_aktif_urutan);
                    const beda = r.risiko_kode && saran !== r.risiko_kode;
                    const alasan = alasanKelolaWilayah(user, { kabupatenId: r.kabupaten_id, kabupatenNama: r.kabupaten_nama });
                    return (
                      <div key={r.kategori_kode} className="glass-soft flex flex-col rounded-2xl p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium">{r.kategori_nama}</p>
                          <RisikoBadge kode={r.risiko_kode} nama={r.risiko_nama} prefix={false} />
                        </div>
                        <dl className="mt-3 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-muted">Saran sistem</dt>
                            <dd className="flex items-center gap-1.5">
                              {beda && <FiZap className="h-3.5 w-3.5 text-warn-siaga" aria-label="Berbeda dengan tingkat saat ini" />}
                              <span className={beda ? "text-warn-siaga" : "text-ink/85"}>{risikoList.find((t) => t.kode === saran)?.nama}</span>
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt className="text-muted">Kejadian 12 bulan</dt>
                            <dd>{r.jumlah_12_bulan} <span className="text-muted">({r.jumlah_berjalan} belum selesai)</span></dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt className="text-muted">Diperbarui</dt>
                            <dd className="truncate text-right">{r.updated_at ? formatTanggal(r.updated_at) : "-"}{r.pengubah_nama ? ` · ${r.pengubah_nama}` : ""}</dd>
                          </div>
                        </dl>
                        {r.faktor && (
                          <details className="group/f mt-3 text-xs">
                            <summary className="flex cursor-pointer list-none items-center gap-1 text-muted transition hover:text-ink">
                              Dasar penilaian <FiChevronDown className="h-3 w-3 transition-transform group-open/f:rotate-180" />
                            </summary>
                            <p className="mt-2 leading-relaxed text-ink/75">{r.faktor}</p>
                          </details>
                        )}
                        <div className="mt-auto pt-4">
                          {alasan ? (
                            <Locked reason={alasan}>Perbarui</Locked>
                          ) : (
                            <Link href={`/dashboard/risiko${qs({ edit: `${r.kabupaten_id}-${r.kategori_kode}` })}`} className={btn.small} scroll={false}>
                              <FiEdit2 className="h-3 w-3" /> Perbarui
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}