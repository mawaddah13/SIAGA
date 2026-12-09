import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiShield } from "react-icons/fi";
import { Card, PeringatanBadge, KategoriBadge, PeringatanStatusBadge, SimulasiBadge, Badge } from "@/components/ui";
import { KejadianList } from "@/components/shared";
import { expirePeringatan, getPeringatanById } from "@/lib/data/peringatan";
import { listKejadian } from "@/lib/data/kejadian";
import { parseKejadianFilters } from "@/lib/filters";
import { parseId } from "@/lib/validation";
import { formatWaktu, kodePeringatan } from "@/lib/format";

export async function generateMetadata({ params }) {
  const id = parseId((await params).id);
  const p = id ? await getPeringatanById(id) : null;
  return { title: p ? p.judul : "Peringatan tidak ditemukan" };
}

export default async function PeringatanDetailPage({ params }) {
  const id = parseId((await params).id);
  if (!id) notFound();
  await expirePeringatan();
  const p = await getPeringatanById(id);
  if (!p) notFound();

  // Kejadian berjalan dengan jenis yang sama di wilayah peringatan
  const terkait = [];
  for (const kabId of (p.wilayah_ids ?? []).slice(0, 6)) {
    const { rows } = await listKejadian({ ...parseKejadianFilters({}), kabupaten: kabId, kategori: p.kategori_kode, status: "berjalan" }, { perPage: 4 });
    terkait.push(...rows);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <Link href="/peringatan" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <FiArrowLeft className="h-4 w-4" /> Kembali ke peringatan dini
      </Link>
      <div className="animate-fade-up">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-white/5 text-muted ring-white/10">{kodePeringatan(p.id)}</Badge>
          <PeringatanBadge kode={p.tingkat_kode} nama={p.tingkat_nama} />
          <KategoriBadge kode={p.kategori_kode} nama={p.kategori_nama} />
          <PeringatanStatusBadge status={p.status} />
          {p.is_simulasi && <SimulasiBadge />}
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-4xl">{p.judul}</h1>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <Card className="p-6">
            <h2 className="font-display text-lg">Deskripsi kondisi</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/85">{p.deskripsi}</p>
          </Card>
          <Card className="border-l-4 border-l-accent p-6">
            <h2 className="flex items-center gap-2 font-display text-lg"><FiShield className="h-5 w-5 text-accent-hover" /> Arahan & tindakan yang disarankan</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/85">{p.arahan}</p>
          </Card>
        </div>
        <Card className="h-fit p-6">
          <dl className="space-y-4 text-sm">
            <div><dt className="text-xs uppercase tracking-wider text-muted">Wilayah berpotensi terdampak</dt><dd className="mt-1">{p.wilayah_nama}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Diterbitkan</dt><dd className="mt-1">{formatWaktu(p.waktu_terbit)}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Berlaku sampai</dt><dd className="mt-1">{p.berlaku_sampai ? formatWaktu(p.berlaku_sampai) : "Sampai diakhiri petugas"}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Diterbitkan oleh</dt><dd className="mt-1">{p.pembuat_nama}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Pembaruan terakhir</dt><dd className="mt-1">{formatWaktu(p.updated_at)}</dd></div>
          </dl>
        </Card>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl">Kejadian {p.kategori_nama.toLowerCase()} yang sedang berlangsung di wilayah ini</h2>
        <KejadianList rows={terkait} />
      </section>
    </main>
  );
}
