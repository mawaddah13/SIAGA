import Link from "next/link";
import { FiPlus, FiEdit2, FiTrash2, FiInfo } from "react-icons/fi";
import { PageHeader, Card, Badge, EmptyState, btn } from "@/components/ui";
import { FlashToast, ConfirmSubmit } from "@/components/client";
import { InformasiForm } from "@/components/forms/AdminForms";
import { requireUser } from "@/lib/auth";
import { getInformasiPublik } from "@/lib/data/referensi";
import { parseId } from "@/lib/validation";
import { formatTanggal } from "@/lib/format";
import { hapusInformasi } from "@/actions/admin";
import ModalForm from "@/components/ModalForm";

export const metadata = { title: "Informasi Publik" };

export default async function InformasiPage({ searchParams }) {
  const sp = await searchParams;
  await requireUser(["admin"]);
  const items = await getInformasiPublik({ onlyPublished: false });
  const editId = parseId(sp.edit);
  const editItem = editId ? items.find((i) => i.id === editId) : null;

  return (
    <>
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow="Administrasi"
        title="Informasi Publik"
        description="Pengumuman tampil sebagai pita informasi di halaman utama. Edukasi tampil di bagian “Siap sebelum terjadi”."
        actions={<Link href="/dashboard/informasi?form=baru" className={btn.primary} scroll={false}><FiPlus className="h-4 w-4" /> Tambah informasi</Link>}
      />
      {(sp.form === "baru" || editItem) && (
        <ModalForm
          key={editItem?.id ?? "baru"}
          judul={editItem ? "Ubah informasi" : "Tambah informasi"}
          keterangan="Pengumuman tampil di pita beranda, edukasi di bagian “Siap sebelum terjadi”."
          tutupHref="/dashboard/informasi"
        >
          <InformasiForm initial={editItem} />
        </ModalForm>
      )}
      {items.length === 0 ? (
        <Card><EmptyState icon={FiInfo} title="Belum ada informasi publik" /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((i) => (
            <Card key={i.id} className="flex flex-col p-5">
              <div className="flex flex-wrap gap-1.5">
                <Badge className={i.tipe === "pengumuman" ? "bg-accent/15 text-accent-hover ring-accent/30" : "bg-white/[0.08] text-ink ring-white/10"}>{i.tipe === "pengumuman" ? "Pengumuman" : "Edukasi"}</Badge>
                {!i.is_published && <Badge className="bg-white/5 text-muted ring-white/10">Disembunyikan</Badge>}
              </div>
              <h3 className="mt-3 font-semibold">{i.judul}</h3>
              <p className="mt-2 flex-1 text-sm text-muted">{i.isi}</p>
              <p className="mt-3 text-xs text-muted/70">Diperbarui {formatTanggal(i.updated_at)}</p>
              <div className="mt-4 flex gap-2 border-t border-line pt-4">
                <Link href={`/dashboard/informasi?edit=${i.id}`} className={btn.small} scroll={false}><FiEdit2 className="h-3 w-3" /> Ubah</Link>
                <ConfirmSubmit action={hapusInformasi} fields={{ id: i.id }} title="Hapus informasi?" message={`"${i.judul}" akan dihapus permanen.`} confirmText="Hapus" className={btn.small}>
                  <FiTrash2 className="h-3 w-3" /> Hapus
                </ConfirmSubmit>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}