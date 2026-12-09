import Link from "next/link";
import { FiPlus, FiDownload } from "react-icons/fi";
import { PageHeader, btn } from "@/components/ui";
import { FlashToast } from "@/components/client";
import { KejadianFilterForm, KejadianList, Pagination } from "@/components/shared";
import { requireUser } from "@/lib/auth";
import { listKejadian } from "@/lib/data/kejadian";
import { getKabupatenList } from "@/lib/data/referensi";
import { parseKejadianFilters, toQueryString } from "@/lib/filters";

export const metadata = { title: "Kejadian Bencana" };

export default async function DashboardKejadianPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(["admin", "petugas"]);
  const filters = parseKejadianFilters(sp);
  if (user.role !== "admin") filters.arsip = false; // arsip hanya untuk admin

  const [data, kabupaten] = await Promise.all([listKejadian(filters), getKabupatenList()]);

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow="Pengelolaan data"
        title="Kejadian Bencana"
        description={user.role === "petugas" ? `Anda dapat menambah dan mengubah kejadian di ${user.kabupaten_nama}. Kejadian wilayah lain hanya dapat dilihat.` : "Kelola seluruh kejadian banjir dan tanah longsor."}
        actions={
          <>
            <a href={`/dashboard/laporan/export${toQueryString(sp, { page: undefined, jenis: "kejadian" })}`} className={btn.secondary}>
              <FiDownload className="h-4 w-4" /> Ekspor CSV
            </a>
            <Link href="/dashboard/kejadian/baru" className={btn.primary}><FiPlus className="h-4 w-4" /> Tambah kejadian</Link>
          </>
        }
      />
      <KejadianFilterForm action="/dashboard/kejadian" sp={sp} kabupaten={kabupaten} showArsip={user.role === "admin"} />
      <div className="mt-5">
        <KejadianList
          rows={data.rows}
          variant="table"
          hrefBase="/dashboard/kejadian"
          user={user}
          emptyAction={<Link href="/dashboard/kejadian/baru" className={btn.primary}><FiPlus className="h-4 w-4" /> Tambah kejadian</Link>}
        />
      </div>
      <Pagination basePath="/dashboard/kejadian" sp={sp} page={data.page} pages={data.pages} total={data.total} />
    </>
  );
}
