import Link from "next/link";
import { FiLock } from "react-icons/fi";
import { btn } from "@/components/ui";

export const metadata = { title: "Akses ditolak" };

export default function TidakDiizinkan() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <div className="animate-fade-up max-w-md text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white/5">
          <FiLock className="h-6 w-6 text-muted" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Akses ditolak</h1>
        <p className="mt-3 text-sm text-muted">Peran akun Anda tidak memiliki hak akses ke halaman ini.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/" className={btn.primary}>Ke beranda</Link>
          <Link href="/login" className={btn.secondary}>Masuk dengan akun lain</Link>
        </div>
      </div>
    </div>
  );
}
