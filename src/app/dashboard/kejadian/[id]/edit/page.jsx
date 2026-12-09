import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import KejadianForm from "@/components/forms/KejadianForm";
import { KelolaFoto } from "@/components/Galeri";
import { FlashToast } from "@/components/client";
import { requireUser, canManageKabupaten } from "@/lib/auth";
import { getKejadianById, getDokumentasi } from "@/lib/data/kejadian";
import { getReferensiForm } from "@/lib/data/referensi";
import { parseId } from "@/lib/validation";
import { toInputWaktu, kodeKejadian } from "@/lib/format";
import { updateKejadian } from "@/actions/kejadian";

export const metadata = { title: "Ubah Kejadian" };

export default async function UbahKejadianPage({ params, searchParams }) {
  const user = await requireUser(["admin", "petugas"]);
  const id = parseId((await params).id);
  if (!id) notFound();
  const k = await getKejadianById(id);
  if (!k) notFound();
  if (!canManageKabupaten(user, k.kabupaten_id)) redirect("/tidak-diizinkan");
  const [refs, foto, sp] = await Promise.all([getReferensiForm(), getDokumentasi(id), searchParams]);

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader eyebrow={kodeKejadian(k.id)} title="Ubah data kejadian" description="Perubahan status, tingkat risiko, wilayah terdampak, dan kondisi otomatis dicatat di riwayat perkembangan." />
      <KejadianForm
        action={updateKejadian}
        refs={refs}
        user={user}
        initial={k}
        defaultWaktu={toInputWaktu(k.waktu_kejadian)}
        cancelHref={`/dashboard/kejadian/${k.id}`}
      />
      <div className="mt-6">
        <KelolaFoto kejadianId={k.id} items={foto} />
      </div>
    </>
  );
}
