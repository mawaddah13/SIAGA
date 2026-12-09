import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import PeringatanForm from "@/components/forms/PeringatanForm";
import { requireUser } from "@/lib/auth";
import { getPeringatanById } from "@/lib/data/peringatan";
import { getReferensiForm } from "@/lib/data/referensi";
import { parseId } from "@/lib/validation";
import { toInputWaktu, kodePeringatan } from "@/lib/format";
import { updatePeringatan } from "@/actions/peringatan";

export const metadata = { title: "Ubah Peringatan" };

export default async function UbahPeringatanPage({ params }) {
  const user = await requireUser(["admin", "petugas"]);
  const id = parseId((await params).id);
  if (!id) notFound();
  const p = await getPeringatanById(id);
  if (!p) notFound();
  if (user.role === "petugas" && !(p.wilayah_ids ?? []).every((k) => k === user.kabupaten_id)) redirect("/tidak-diizinkan");
  const refs = await getReferensiForm();

  return (
    <>
      <PageHeader eyebrow={kodePeringatan(p.id)} title="Ubah peringatan" description="Perubahan dicatat di riwayat aktivitas. Jika peringatan masih berlaku, pengguna terkait menerima notifikasi pembaruan." />
      <PeringatanForm
        action={updatePeringatan}
        refs={refs}
        user={user}
        initial={{ ...p, berlaku_sampai_input: p.berlaku_sampai ? toInputWaktu(p.berlaku_sampai) : "" }}
        defaultTerbit={toInputWaktu(p.waktu_terbit)}
      />
    </>
  );
}
