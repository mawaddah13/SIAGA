import Link from "next/link";
import { FiMapPin, FiBell, FiUser, FiLock, FiGrid } from "react-icons/fi";
import { PageHeader, Card, btn } from "@/components/ui";
import { FlashToast } from "@/components/client";
import { ProfilForm, PasswordForm, PantauanForm, PreferensiForm } from "@/components/forms/AkunForms";
import { requireUser } from "@/lib/auth";
import { getProfil, getPreferensiNotifikasi } from "@/lib/data/pengguna";
import { getKabupatenList, getPantauan } from "@/lib/data/referensi";
import { ROLE_LABEL } from "@/lib/constants";

export const metadata = { title: "Akun Saya" };

export default async function AkunPage({ searchParams }) {
  const sp = await searchParams;
  const user = await requireUser(null, "/akun");
  const isWarga = user.role === "masyarakat";

  const [profil, kabupaten, pantauan, pref] = await Promise.all([
    getProfil(user.id),
    isWarga ? getKabupatenList() : [],
    isWarga ? getPantauan(user.id) : [],
    isWarga ? getPreferensiNotifikasi(user.id) : null,
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <FlashToast code={sp.pesan} />
      <PageHeader
        eyebrow={ROLE_LABEL[user.role]}
        title="Akun Saya"
        description={isWarga ? "Atur wilayah yang ingin Anda pantau dan jenis notifikasi yang ingin diterima." : "Kelola profil dan password akun Anda."}
        actions={!isWarga && <Link href="/dashboard" className={btn.secondary}><FiGrid className="h-4 w-4" /> Kembali ke dashboard</Link>}
      />

      {isWarga && (
        <div className="mb-6 grid gap-6 lg:grid-cols-5">
          <Card className="p-6 lg:col-span-3">
            <h2 className="flex items-center gap-2 font-display text-lg"><FiMapPin className="h-5 w-5 text-accent-hover" /> Wilayah pantauan</h2>
            <p className="mb-5 mt-1 text-sm text-muted">Anda akan menerima notifikasi untuk kabupaten/kota yang dipilih.</p>
            <PantauanForm kabupaten={kabupaten} selectedIds={pantauan.map((p) => p.id)} />
          </Card>
          <Card className="p-6 lg:col-span-2">
            <h2 className="flex items-center gap-2 font-display text-lg"><FiBell className="h-5 w-5 text-accent-hover" /> Pengaturan notifikasi</h2>
            <p className="mb-5 mt-1 text-sm text-muted">Pilih jenis informasi yang ingin diterima.</p>
            <PreferensiForm pref={pref} />
          </Card>
        </div>
      )}

      {isWarga && pantauan.length > 0 && (
        <Card className="mb-6 p-6">
          <h2 className="font-display text-lg">Kondisi wilayah pantauan</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {pantauan.map((w) => (
              <Link key={w.id} href={`/peta?kabupaten=${w.id}`} className="rounded-xl glass-soft p-4 transition hover:border-white/25 hover:bg-white/[0.03]">
                <p className="font-medium">{w.nama}</p>
                <p className="mt-1 text-xs text-muted">{w.kejadian_berjalan} kejadian belum selesai · {w.peringatan_aktif} peringatan berlaku</p>
              </Link>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-5 flex items-center gap-2 font-display text-lg"><FiUser className="h-5 w-5 text-accent-hover" /> Profil</h2>
          <ProfilForm user={profil} />
        </Card>
        <Card className="p-6">
          <h2 className="mb-5 flex items-center gap-2 font-display text-lg"><FiLock className="h-5 w-5 text-accent-hover" /> Keamanan</h2>
          <PasswordForm />
        </Card>
      </div>
    </main>
  );
}
