import { PageHeader } from "@/components/ui";
import KejadianForm from "@/components/forms/KejadianForm";
import { requireUser } from "@/lib/auth";
import { getReferensiForm } from "@/lib/data/referensi";
import { toInputWaktu } from "@/lib/format";
import { createKejadian } from "@/actions/kejadian";

export const metadata = { title: "Tambah Kejadian" };

export default async function TambahKejadianPage() {
  const user = await requireUser(["admin", "petugas"]);
  const refs = await getReferensiForm();
  return (
    <>
      <PageHeader eyebrow="Kejadian bencana" title="Catat kejadian baru" description="Isi informasi kejadian banjir atau tanah longsor. Data langsung tampil di peta, dashboard, dan halaman publik setelah disimpan." />
      <KejadianForm action={createKejadian} refs={refs} user={user} defaultWaktu={toInputWaktu(new Date())} />
    </>
  );
}
