import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiEdit2, FiArchive, FiRotateCcw, FiExternalLink } from "react-icons/fi";
import KejadianDetail from "@/components/KejadianDetail";
import { KelolaLapangan } from "@/components/forms/LapanganForms";
import { Card, btn } from "@/components/ui";
import { FlashToast, ConfirmSubmit } from "@/components/client";
import { Locked } from "@/components/Kontrol";
import { requireUser } from "@/lib/auth";
import { alasanKelolaWilayah, alasanAdminSaja } from "@/lib/izin";
import { getKejadianById, getRiwayatKejadian, getDokumentasi, getPenanganan, getDampak } from "@/lib/data/kejadian";
import { expirePeringatan, getPeringatanAktif } from "@/lib/data/peringatan";
import { getTingkatRisikoList } from "@/lib/data/referensi";
import { parseId } from "@/lib/validation";
import { arsipKejadian, pulihkanKejadian } from "@/actions/kejadian";

export const metadata = { title: "Detail Kejadian" };

export default async function DashboardKejadianDetail({ params, searchParams }) {
  const [{ id: rawId }, sp] = await Promise.all([params, searchParams]);
  const user = await requireUser(["admin", "petugas"]);
  const id = parseId(rawId);
  if (!id) notFound();
  await expirePeringatan();
  const k = await getKejadianById(id, { includeArchived: user.role === "admin" });
  if (!k) notFound();

  const [riwayat, peringatan, risikoList, dokumentasi, penanganan, dampak] = await Promise.all([
    getRiwayatKejadian(id),
    getPeringatanAktif({ kabupatenId: k.kabupaten_id, limit: 3 }),
    getTingkatRisikoList(),
    getDokumentasi(id),
    getPenanganan(id),
    getDampak(id),
  ]);

  // Tombol tetap ditampilkan; bila tidak berhak, tampil terkunci beserta alasannya
  const alasanUbah = alasanKelolaWilayah(user, { kabupatenId: k.kabupaten_id, kabupatenNama: k.kabupaten_nama, diarsipkan: Boolean(k.diarsipkan_at) });
  const kelola = { boleh: !alasanUbah, alasan: alasanUbah };
  const alasanArsip = alasanAdminSaja(user, "Mengarsipkan kejadian");

  const aside = (
    <Card className="p-5">
      <p className="mb-3 text-xs font-medium text-muted">Tindakan</p>
      <div className="flex flex-wrap gap-2">
        {kelola.boleh ? (
          <Link href={`/dashboard/kejadian/${k.id}/edit`} className={btn.primary}><FiEdit2 className="h-4 w-4" /> Ubah data & foto</Link>
        ) : (
          <Locked reason={kelola.alasan} size="secondary"><FiEdit2 className="h-4 w-4" /> Ubah data & foto</Locked>
        )}
        {!k.diarsipkan_at && <Link href={`/kejadian/${k.id}`} className={btn.secondary}><FiExternalLink className="h-4 w-4" /> Tampilan publik</Link>}
        {!k.diarsipkan_at &&
          (alasanArsip ? (
            <Locked reason={alasanArsip} size="secondary"><FiArchive className="h-4 w-4" /> Arsipkan</Locked>
          ) : (
            <ConfirmSubmit
              action={arsipKejadian}
              fields={{ id: k.id }}
              title="Arsipkan kejadian?"
              message="Kejadian tidak lagi ditampilkan untuk publik dan tidak dihitung dalam statistik. Riwayat, penanganan, dan dokumentasi tetap tersimpan dan dapat dipulihkan."
              confirmText="Arsipkan"
            >
              <FiArchive className="h-4 w-4" /> Arsipkan
            </ConfirmSubmit>
          ))}
        {user.role === "admin" && k.diarsipkan_at && (
          <ConfirmSubmit action={pulihkanKejadian} fields={{ id: k.id }} title="Pulihkan kejadian?" message="Kejadian akan kembali tampil di halaman publik dan statistik." confirmText="Pulihkan" tone="primary" className={btn.primary}>
            <FiRotateCcw className="h-4 w-4" /> Pulihkan dari arsip
          </ConfirmSubmit>
        )}
      </div>
    </Card>
  );

  return (
    <>
      <FlashToast code={sp.pesan} />
      <Link href="/dashboard/kejadian" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <FiArrowLeft className="h-4 w-4" /> Daftar kejadian
      </Link>
      <KejadianDetail
        k={k}
        riwayat={riwayat}
        peringatan={peringatan}
        aside={aside}
        dampak={dampak}
        penanganan={penanganan}
        dokumentasi={dokumentasi}
        kelola={kelola}
        peringatanHref={(p) => `/dashboard/peringatan/${p.id}/edit`}
        manage={<KelolaLapangan kejadian={k} risikoList={risikoList} dampak={dampak} izin={kelola} />}
      />
    </>
  );
}
