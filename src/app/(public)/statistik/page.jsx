import { PageHeader, inputCls, FilterField } from "@/components/ui";
import StatistikPanel from "@/components/StatistikPanel";
import { getRingkasan, getPerBulan, getPerRisiko, getPerStatus, getPerKabupaten, getPerKecamatan } from "@/lib/data/stats";
import { getKabupatenList } from "@/lib/data/referensi";
import { parseKejadianFilters } from "@/lib/filters";
import Select from "@/components/Select";
import { FilterPanel } from "@/components/Kontrol";

export const metadata = { title: "Statistik Kejadian" };

export default async function StatistikPage({ searchParams }) {
  const sp = await searchParams;
  const f = parseKejadianFilters(sp);
  const filters = { kategori: f.kategori, kabupaten: f.kabupaten, dari: f.dari, sampai: f.sampai };

  const [ringkasan, perBulan, perRisiko, perStatus, perKabupaten, perKecamatan, kabupaten] = await Promise.all([
    getRingkasan(filters),
    getPerBulan(filters),
    getPerRisiko(filters),
    getPerStatus(filters),
    getPerKabupaten(filters, { limit: 10 }),
    getPerKecamatan(filters, { limit: 10 }),
    getKabupatenList(),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Data dari database SIAGA"
        title="Statistik Kejadian"
        description="Statistik kejadian banjir dan tanah longsor berdasarkan wilayah dan periode. Tanpa filter tanggal, grafik bulanan menampilkan 12 bulan terakhir."
      />
      <FilterPanel action="/statistik" resetHref="/statistik" aktif={[f.kategori, f.kabupaten, f.dari, f.sampai].filter(Boolean).length}>
        <FilterField label="Jenis bencana">
          <Select name="kategori" defaultValue={f.kategori ?? ""} aria-label="Jenis bencana">
            <option value="">Semua jenis</option>
            <option value="banjir">Banjir</option>
            <option value="longsor">Tanah longsor</option>
          </Select>
        </FilterField>
        <FilterField label="Wilayah">
          <Select name="kabupaten" defaultValue={f.kabupaten ?? ""} aria-label="Wilayah">
            <option value="">Seluruh Sulawesi Selatan</option>
            {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </Select>
        </FilterField>
        <FilterField label="Dari tanggal" htmlFor="s-dari">
          <input id="s-dari" type="date" name="dari" defaultValue={f.dari ?? ""} className={inputCls} />
        </FilterField>
        <FilterField label="Sampai tanggal" htmlFor="s-sampai">
          <input id="s-sampai" type="date" name="sampai" defaultValue={f.sampai ?? ""} className={inputCls} />
        </FilterField>
      </FilterPanel>

      {ringkasan.total === 0 ? (
        <p className="glass rounded-2xl p-10 text-center text-sm text-muted">Tidak ada kejadian pada filter ini.</p>
      ) : (
        <StatistikPanel
          ringkasan={ringkasan}
          perBulan={perBulan}
          perRisiko={perRisiko}
          perStatus={perStatus}
          perKabupaten={perKabupaten}
          perKecamatan={perKecamatan}
          filterSp={sp}
        />
      )}
    </main>
  );
}
