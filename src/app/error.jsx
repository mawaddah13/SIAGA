"use client";
// Ditampilkan bila terjadi kesalahan saat memuat halaman (mis. database tidak dapat dihubungi).
import Link from "next/link";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import { btn } from "@/components/ui";

export default function Error({ error, reset }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <div className="animate-fade-up glass-strong w-full max-w-md rounded-[28px] p-10 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-accent/10">
          <FiAlertTriangle className="h-6 w-6 text-accent-hover" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Gagal memuat data</h1>
        <p className="mt-3 text-sm text-muted">
          Terjadi masalah saat mengambil data. Kemungkinan koneksi ke database sedang terganggu.
          Silakan coba lagi beberapa saat lagi.
        </p>
        {error?.digest && <p className="mt-2 text-xs text-muted/60">Kode: {error.digest}</p>}
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={() => reset()} className={btn.primary}>
            <FiRefreshCw className="h-4 w-4" /> Coba lagi
          </button>
          <Link href="/" className={btn.secondary}>Ke beranda</Link>
        </div>
      </div>
    </div>
  );
}
