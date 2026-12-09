import Link from "next/link";
import { FiPlus, FiEdit2, FiStopCircle, FiXCircle, FiAlertTriangle } from "react-icons/fi";
import { PageHeader, Card, EmptyState, btn, cx, FilterField } from "@/components/ui";
import { FlashToast, ConfirmSubmit } from "@/components/client";
import { PeringatanCard, Pagination } from "@/components/shared";
import { requireUser } from "@/lib/auth";
import { expirePeringatan, listPeringatan, parsePeringatanFilters } from "@/lib/data/peringatan";
import { getKabupatenList } from "@/lib/data/referensi";
import { ubahStatusPeringatan } from "@/actions/peringatan";
import Select from "@/components/Select";
import { FilterPanel, Locked } from "@/components/Kontrol";
import { alasanKelolaPeringatan } from "@/lib/izin";

export const metadata = { title: "Peringatan Dini" };

export default async function DashboardPeringatanPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(["admin", "petugas"]);
  await expirePeringatan();
  const f = parsePeringatanFilters(sp);
  const [data, kabupaten] = await Promise.all([listPeringatan(f), getKabupatenList()]);
  const sorot = Number(sp.sorot) || null;

  // Petugas hanya boleh mengelola peringatan yang seluruh wilayahnya = wilayah tugasnya.
  // Tombol tetap ditampilkan; bila tidak berhak, tampil terkunci beserta alasannya.
  const alasan = (p) => alasanKelolaPeringatan(user, p.wilayah_ids ?? [], p.wilayah_nama);

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow="Peringatan dini"
        title="Kelola Peringatan"
        description="Tingkat peringatan (Waspada/Siaga/Awas) adalah tingkat kewaspadaan, berbeda dengan tingkat risiko. Peringatan yang lewat masa berlaku otomatis berakhir."
        actions={<Link href="/dashboard/peringatan/baru" className={btn.primary}><FiPlus className="h-4 w-4" /> Terbitkan peringatan</Link>}
      />

      <div className="mb-4 flex w-fit gap-1 rounded-full glass-soft p-1 text-sm">
        {[["aktif", "Berlaku"], ["riwayat", "Riwayat"], ["semua", "Semua"]].map(([value, label]) => (
          <Link key={value} href={`/dashboard/peringatan?status=${value}`} className={cx("rounded-full px-4 py-1.5 transition", f.status === value ? "bg-white/[0.12] text-ink" : "text-muted hover:text-ink")}>
            {label}
          </Link>
        ))}
      </div>
      <FilterPanel action="/dashboard/peringatan" resetHref={`/dashboard/peringatan?status=${f.status}`} aktif={[f.kategori, f.kabupaten].filter(Boolean).length} kolom={2} hidden={{ status: f.status }}>
        <FilterField label="Jenis bencana">
          <Select name="kategori" defaultValue={f.kategori ?? ""} aria-label="Jenis">
            <option value="">Semua jenis</option>
            <option value="banjir">Banjir</option>
            <option value="longsor">Tanah longsor</option>
          </Select>
        </FilterField>
        <FilterField label="Kabupaten / kota">
          <Select name="kabupaten" defaultValue={f.kabupaten ?? ""} aria-label="Wilayah">
            <option value="">Semua wilayah</option>
            {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </Select>
        </FilterField>
      </FilterPanel>

      {data.rows.length === 0 ? (
        <Card><EmptyState icon={FiAlertTriangle} title="Tidak ada peringatan" description="Belum ada peringatan untuk filter ini." /></Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {data.rows.map((p, i) => (
            <PeringatanCard
              key={p.id}
              order={i % 6}
              p={p}
              href={`/peringatan/${p.id}`}
              highlight={p.id === sorot}
              actions={
                !alasan(p) ? (
                  <>
                    <Link href={`/dashboard/peringatan/${p.id}/edit`} className={btn.small}><FiEdit2 className="h-3 w-3" /> Ubah</Link>
                    {p.status === "aktif" && (
                      <>
                        <ConfirmSubmit action={ubahStatusPeringatan} fields={{ id: p.id, status: "berakhir" }} title="Akhiri peringatan?" message="Peringatan akan berstatus berakhir dan pengguna di wilayah terkait menerima notifikasi." confirmText="Akhiri" className={btn.small} tone="primary">
                          <FiStopCircle className="h-3 w-3" /> Akhiri
                        </ConfirmSubmit>
                        <ConfirmSubmit action={ubahStatusPeringatan} fields={{ id: p.id, status: "dibatalkan" }} title="Batalkan peringatan?" message="Gunakan jika peringatan diterbitkan karena kekeliruan atau kondisi berubah drastis." confirmText="Batalkan peringatan" className={btn.small}>
                          <FiXCircle className="h-3 w-3" /> Batalkan
                        </ConfirmSubmit>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Locked reason={alasan(p)}>Ubah</Locked>
                    {p.status === "aktif" && <Locked reason={alasan(p)}>Akhiri</Locked>}
                    {p.status === "aktif" && <Locked reason={alasan(p)}>Batalkan</Locked>}
                  </>
                )
              }
            />
          ))}
        </div>
      )}
      <Pagination basePath="/dashboard/peringatan" sp={sp} page={data.page} pages={data.pages} total={data.total} />
    </>
  );
}
