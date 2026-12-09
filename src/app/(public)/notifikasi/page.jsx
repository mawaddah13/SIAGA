import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { NotifikasiList } from "@/components/shared";
import { requireUser } from "@/lib/auth";
import { listNotifikasi } from "@/lib/data/notifikasi";

export const metadata = { title: "Notifikasi" };

export default async function NotifikasiPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(null, "/notifikasi");
  if (user.role !== "masyarakat") redirect("/dashboard/notifikasi");
  const data = await listNotifikasi(user.id, { page: Math.max(1, Number(sp.page) || 1), hanyaBelumDibaca: sp.filter === "belum" });

  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6">
      <PageHeader eyebrow="Wilayah pantauan" title="Notifikasi" description="Pemberitahuan kejadian, perkembangan, dan peringatan dini untuk wilayah yang Anda pantau." />
      <NotifikasiList data={data} basePath="/notifikasi" sp={sp} />
    </main>
  );
}
