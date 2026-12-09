// Bagian statistik yang dipakai halaman Statistik (publik) dan Laporan (dashboard).
import { FiActivity } from "react-icons/fi";
import { Card, StatTile } from "./ui";
import { CountUp } from "./client";
import { BarList, MonthlyChart, Donut } from "./charts";
import { KATEGORI_HEX } from "@/lib/constants";
import { toQueryString } from "@/lib/filters";

export default function StatistikPanel({ ringkasan, perBulan, perRisiko, perStatus, perKabupaten, perKecamatan, filterSp = {}, kejadianBase = "/kejadian" }) {
  const statusColor = { aktif: "#F03D16", penanganan: "#EAB308", selesai: "#64748B" };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatTile label="Total kejadian" value={<CountUp value={ringkasan.total} />} icon={FiActivity} />
        <StatTile label="Banjir" value={<CountUp value={ringkasan.banjir} />} tone="banjir" />
        <StatTile label="Tanah longsor" value={<CountUp value={ringkasan.longsor} />} tone="longsor" />
        <StatTile label="Aktif" value={<CountUp value={ringkasan.aktif} />} tone="accent" />
        <StatTile label="Penanganan" value={<CountUp value={ringkasan.penanganan} />} tone="sedang" />
        <StatTile label="Selesai" value={<CountUp value={ringkasan.selesai} />} tone="muted" />
      </div>

      <Card className="p-6">
        <h3 className="mb-5 font-display text-lg">Kejadian per bulan</h3>
        <MonthlyChart data={perBulan} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-5 font-display text-lg">Berdasarkan tingkat risiko</h3>
          <Donut items={perRisiko} />
        </Card>
        <Card className="p-6">
          <h3 className="mb-5 font-display text-lg">Berdasarkan status</h3>
          <Donut items={perStatus.map((s) => ({ ...s, color: statusColor[s.kode] }))} />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="font-display text-lg">Berdasarkan kabupaten/kota</h3>
          <p className="mb-5 mt-1 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: KATEGORI_HEX.banjir }} /> Banjir</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: KATEGORI_HEX.longsor }} /> Longsor</span>
          </p>
          <BarList
            items={perKabupaten}
            split={[{ key: "banjir", color: KATEGORI_HEX.banjir }, { key: "longsor", color: KATEGORI_HEX.longsor }]}
            hrefFor={(k) => `${kejadianBase}${toQueryString(filterSp, { kabupaten: String(k.id), page: undefined })}`}
          />
        </Card>
        <Card className="p-6">
          <h3 className="mb-5 font-display text-lg">Kecamatan dengan kejadian terbanyak</h3>
          <BarList items={perKecamatan.map((k) => ({ ...k, nama: `${k.nama} (${k.kabupaten_nama.replace("Kabupaten ", "")})` }))} color="#1E5BA8" />
        </Card>
      </div>
    </div>
  );
}
