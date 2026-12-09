import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { btn } from "@/components/ui";

export const metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <div className="animate-fade-up glass-strong w-full max-w-md rounded-[28px] p-10 text-center">
        <p className="text-aurora-gradient font-display text-8xl font-semibold">404</p>
        <h1 className="mt-3 font-display text-2xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted">Data mungkin sudah diarsipkan atau alamatnya salah.</p>
        <Link href="/" className={`${btn.primary} mt-7`}>
          <FiArrowLeft className="h-4 w-4" /> Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
