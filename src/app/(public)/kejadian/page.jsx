import { PageHeader } from "@/components/ui";
import { KejadianFilterForm, KejadianList, Pagination } from "@/components/shared";
import { listKejadian } from "@/lib/data/kejadian";
import { getKabupatenList } from "@/lib/data/referensi";
import { parseKejadianFilters } from "@/lib/filters";

export const metadata = { title: "Kejadian & Riwayat Bencana" };

export default async function KejadianPage({ searchParams }) {
  const sp = await searchParams;
  const filters = { ...parseKejadianFilters(sp), arsip: false };
  const [data, kabupaten] = await Promise.all([listKejadian(filters), getKabupatenList()]);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Monitoring kejadian"
        title="Kejadian & Riwayat"
        description="Seluruh kejadian banjir dan tanah longsor yang tercatat, termasuk yang sudah selesai. Gunakan filter periode untuk melihat riwayat."
      />
      <KejadianFilterForm action="/kejadian" sp={sp} kabupaten={kabupaten} />
      <div className="mt-6">
        <KejadianList rows={data.rows} />
      </div>
      <Pagination basePath="/kejadian" sp={sp} page={data.page} pages={data.pages} total={data.total} />
    </main>
  );
}
