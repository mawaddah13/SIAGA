import { PageHeader } from "@/components/ui";
import PeringatanForm from "@/components/forms/PeringatanForm";
import { requireUser } from "@/lib/auth";
import { getReferensiForm } from "@/lib/data/referensi";
import { toInputWaktu } from "@/lib/format";
import { createPeringatan } from "@/actions/peringatan";

export const metadata = { title: "Terbitkan Peringatan" };

export default async function TerbitkanPeringatanPage() {
  const user = await requireUser(["admin", "petugas"]);
  const refs = await getReferensiForm();
  return (
    <>
      <PageHeader eyebrow="Peringatan dini" title="Terbitkan peringatan" description="Pengguna yang memantau wilayah terpilih akan langsung menerima notifikasi." />
      <PeringatanForm action={createPeringatan} refs={refs} user={user} defaultTerbit={toInputWaktu(new Date())} />
    </>
  );
}
