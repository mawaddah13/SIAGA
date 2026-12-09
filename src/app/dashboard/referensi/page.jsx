import { PageHeader, Card, KategoriBadge, RisikoBadge, PeringatanBadge } from "@/components/ui";
import { ReferensiForm } from "@/components/forms/AdminForms";
import { requireUser } from "@/lib/auth";
import { getKategoriList, getTingkatRisikoList, getTingkatPeringatanList } from "@/lib/data/referensi";

export const metadata = { title: "Kategori & Tingkat" };

export default async function ReferensiPage() {
  await requireUser(["admin"]);
  const [kategori, risiko, peringatan] = await Promise.all([getKategoriList(), getTingkatRisikoList(), getTingkatPeringatanList()]);

  const sections = [
    { title: "Kategori bencana", desc: "Sistem hanya menangani banjir dan tanah longsor, sehingga kategori tidak dapat ditambah.", tabel: "kategori_bencana", key: "deskripsi", items: kategori, badge: (i) => <KategoriBadge kode={i.kode} nama={i.nama} /> },
    { title: "Tingkat risiko", desc: "Penilaian besarnya risiko suatu kejadian/wilayah.", tabel: "tingkat_risiko", key: "keterangan", items: risiko, badge: (i) => <RisikoBadge kode={i.kode} nama={i.nama} prefix={false} /> },
    { title: "Tingkat peringatan", desc: "Tingkat kewaspadaan pada informasi peringatan dini (berbeda dari tingkat risiko).", tabel: "tingkat_peringatan", key: "keterangan", items: peringatan, badge: (i) => <PeringatanBadge kode={i.kode} nama={i.nama} /> },
  ];

  return (
    <>
      <PageHeader eyebrow="Administrasi" title="Kategori & Tingkat" description="Kelola nama dan keterangan data referensi. Kode tetap agar konsisten dengan data yang sudah tersimpan." />
      <div className="space-y-4">
        {sections.map((s) => (
          <Card key={s.tabel} className="p-5">
            <h2 className="font-display text-lg">{s.title}</h2>
            <p className="mb-4 mt-1 text-xs text-muted">{s.desc}</p>
            <div className="space-y-3">
              {s.items.map((item) => (
                <div key={item.id} className="rounded-xl glass-soft p-3">
                  <div className="mb-2">{s.badge(item)}</div>
                  <ReferensiForm tabel={s.tabel} item={item} keteranganKey={s.key} />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
