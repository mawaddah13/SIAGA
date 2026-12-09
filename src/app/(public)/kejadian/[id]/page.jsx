import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiBell, FiEdit2 } from "react-icons/fi";
import KejadianDetail from "@/components/KejadianDetail";
import { Card, btn, cx } from "@/components/ui";
import { getCurrentUser, canManageKabupaten } from "@/lib/auth";
import { getKejadianById, getRiwayatKejadian, getDokumentasi, getPenanganan, getDampak } from "@/lib/data/kejadian";
import { expirePeringatan, getPeringatanAktif } from "@/lib/data/peringatan";
import { parseId } from "@/lib/validation";
import { isMemantau } from "@/lib/data/pengguna";
import { togglePantauan } from "@/actions/akun";

export async function generateMetadata({ params }) {
  const id = parseId((await params).id);
  const k = id ? await getKejadianById(id) : null;
  return { title: k ? k.judul : "Kejadian tidak ditemukan" };
}

export default async function KejadianDetailPage({ params }) {
  const id = parseId((await params).id);
  if (!id) notFound();
  await expirePeringatan();
  const k = await getKejadianById(id);
  if (!k) notFound();

  const [riwayat, peringatan, user, dokumentasi, penanganan, dampak] = await Promise.all([
    getRiwayatKejadian(id),
    getPeringatanAktif({ kabupatenId: k.kabupaten_id, limit: 5 }),
    getCurrentUser(),
    getDokumentasi(id),
    getPenanganan(id),
    getDampak(id),
  ]);

  const watched = user?.role === "masyarakat" ? await isMemantau(user.id, k.kabupaten_id) : false;

  const aside = (
    <Card className="p-5">
      <p className="text-sm font-medium">Pantau {k.kabupaten_nama}</p>
      <p className="mt-1 text-xs text-muted">Dapatkan notifikasi saat ada kejadian baru, perkembangan, atau peringatan dini di wilayah ini.</p>
      <div className="mt-4">
        {user?.role === "masyarakat" ? (
          <form action={togglePantauan}>
            <input type="hidden" name="kabupaten_id" value={k.kabupaten_id} />
            <input type="hidden" name="kembali" value={`/kejadian/${k.id}`} />
            <button className={cx(watched ? btn.secondary : btn.primary, "w-full")}>
              <FiBell className="h-4 w-4" /> {watched ? "Berhenti memantau wilayah ini" : "Pantau wilayah ini"}
            </button>
          </form>
        ) : !user ? (
          <Link href={`/login?next=/kejadian/${k.id}`} className={cx(btn.primary, "w-full")}>
            <FiBell className="h-4 w-4" /> Masuk untuk memantau
          </Link>
        ) : canManageKabupaten(user, k.kabupaten_id) ? (
          <Link href={`/dashboard/kejadian/${k.id}`} className={cx(btn.primary, "w-full")}>
            <FiEdit2 className="h-4 w-4" /> Kelola laporan & dokumentasi
          </Link>
        ) : (
          <Link href={`/dashboard/kejadian/${k.id}`} className={cx(btn.secondary, "w-full")}>
            Lihat di dashboard
          </Link>
        )}
      </div>
    </Card>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <Link href="/kejadian" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <FiArrowLeft className="h-4 w-4" /> Kembali ke daftar kejadian
      </Link>
      <KejadianDetail
        k={k}
        riwayat={riwayat}
        peringatan={peringatan}
        aside={aside}
        dampak={dampak}
        penanganan={penanganan}
        dokumentasi={dokumentasi}
      />
    </main>
  );
}
