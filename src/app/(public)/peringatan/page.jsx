import Link from "next/link";
import { FiAlertTriangle } from "react-icons/fi";
import { PageHeader, Card, EmptyState, cx, FilterField } from "@/components/ui";
import { PeringatanCard, Pagination } from "@/components/shared";
import { expirePeringatan, listPeringatan, parsePeringatanFilters } from "@/lib/data/peringatan";
import { getKabupatenList } from "@/lib/data/referensi";
import Select from "@/components/Select";
import { FilterPanel } from "@/components/Kontrol";

export const metadata = { title: "Peringatan Dini" };

export default async function PeringatanPage({ searchParams }) {
  const sp = await searchParams;
  await expirePeringatan();
  const f = parsePeringatanFilters(sp);
  const [data, kabupaten] = await Promise.all([listPeringatan(f), getKabupatenList()]);
  const tabs = [
    ["aktif", "Sedang berlaku"],
    ["riwayat", "Riwayat"],
    ["semua", "Semua"],
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Informasi kewaspadaan"
        title="Peringatan Dini"
        description="Waspada, Siaga, dan Awas menunjukkan tingkat kewaspadaan. Peringatan yang melewati masa berlaku otomatis berstatus berakhir."
      />
      <div className="mb-4 flex w-fit gap-1 rounded-full glass-soft p-1 text-sm">
        {tabs.map(([value, label]) => (
          <Link
            key={value}
            href={`/peringatan?status=${value}${f.kabupaten ? `&kabupaten=${f.kabupaten}` : ""}`}
            className={cx("rounded-full px-4 py-1.5 transition", f.status === value ? "bg-white/[0.12] text-ink" : "text-muted hover:text-ink")}
          >
            {label}
          </Link>
        ))}
      </div>
      <FilterPanel action="/peringatan" resetHref={`/peringatan?status=${f.status}`} aktif={[f.kategori, f.tingkat, f.kabupaten].filter(Boolean).length} kolom={3} hidden={{ status: f.status }}>
        <FilterField label="Jenis bencana">
          <Select name="kategori" defaultValue={f.kategori ?? ""} aria-label="Jenis bencana">
            <option value="">Semua jenis</option>
            <option value="banjir">Banjir</option>
            <option value="longsor">Tanah longsor</option>
          </Select>
        </FilterField>
        <FilterField label="Tingkat peringatan">
          <Select name="tingkat" defaultValue={f.tingkat ?? ""} aria-label="Tingkat peringatan">
            <option value="">Semua tingkat</option>
            <option value="waspada">Waspada</option>
            <option value="siaga">Siaga</option>
            <option value="awas">Awas</option>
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
        <Card>
          <EmptyState icon={FiAlertTriangle} title="Tidak ada peringatan" description={f.status === "aktif" ? "Saat ini tidak ada peringatan dini yang berlaku untuk filter ini." : "Tidak ada peringatan yang cocok dengan filter."} />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.rows.map((p, i) => <PeringatanCard key={p.id} p={p} order={i % 6} href={`/peringatan/${p.id}`} />)}
        </div>
      )}
      <Pagination basePath="/peringatan" sp={sp} page={data.page} pages={data.pages} total={data.total} />
    </main>
  );
}
