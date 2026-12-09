import { redirect } from "next/navigation";
import { DaftarForm } from "@/components/forms/AuthForms";
import { getCurrentUser, homeFor } from "@/lib/auth";
import { getKabupatenList } from "@/lib/data/referensi";

export const metadata = { title: "Daftar Akun Masyarakat" };

export default async function DaftarPage() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user));
  const kabupaten = await getKabupatenList();

  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-aurora">Akun masyarakat</p>
      <h1 className="mt-2 font-display text-4xl font-semibold">Daftar & pantau wilayah</h1>
      <p className="mt-2 text-sm text-muted">
        Dengan akun, Anda dapat memilih wilayah pantauan dan menerima notifikasi saat ada kejadian atau peringatan dini baru.
        Akun petugas dibuat oleh admin.
      </p>
      <div className="mt-6">
        <DaftarForm kabupaten={kabupaten} />
      </div>
    </>
  );
}
