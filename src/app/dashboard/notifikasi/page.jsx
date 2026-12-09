import { PageHeader } from "@/components/ui";
import { NotifikasiList } from "@/components/shared";
import { requireUser } from "@/lib/auth";
import { listNotifikasi } from "@/lib/data/notifikasi";

export const metadata = { title: "Notifikasi" };

export default async function DashboardNotifikasiPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(["admin", "petugas"]);
  const data = await listNotifikasi(user.id, { page: Math.max(1, Number(sp.page) || 1), hanyaBelumDibaca: sp.filter === "belum" });
  return (
    <>
      <PageHeader
        eyebrow="Notifikasi internal"
        title="Notifikasi"
        description={user.role === "admin" ? "Admin menerima notifikasi dari seluruh wilayah." : `Notifikasi untuk wilayah tugas ${user.kabupaten_nama}.`}
      />
      <NotifikasiList data={data} basePath="/dashboard/notifikasi" sp={sp} />
    </>
  );
}
