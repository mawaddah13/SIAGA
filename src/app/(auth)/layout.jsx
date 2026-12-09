import Link from "next/link";
import Image from "next/image";
import { FiArrowLeft } from "react-icons/fi";
import HeroScene from "@/components/HeroScene";

// Tampilan halaman masuk/daftar: pemandangan aurora di latar, formulir di panel kaca.
export default function AuthLayout({ children }) {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <HeroScene uid="auth" className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04111a]/80 via-[#04111a]/40 to-[#04111a]/70" />
      </div>

      <div className="mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16">
        <div className="flex flex-col justify-between self-stretch py-2 lg:py-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="group flex items-center gap-2.5">
              <Image src="/logo.png" alt="Logo SIAGA" width={34} height={34} className="h-[34px] w-[34px] object-contain" />
              <span className="font-display text-xl font-semibold tracking-wide">SIAGA</span>
            </Link>
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-sm text-ink/80 backdrop-blur-md transition hover:border-aurora/40 hover:text-ink lg:hidden"
            >
              <FiArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" /> Beranda
            </Link>
          </div>
          <div className="animate-fade-up hidden lg:block">
            <h2 className="font-display text-6xl font-semibold leading-[1.05]">
              Pantau.
              <br />
              Petakan.
              <br />
              <span className="text-aurora-gradient italic">Siaga.</span>
            </h2>
            <p className="mt-5 max-w-sm leading-relaxed text-ink/80">
              Sistem Informasi Ancaman dan Geografis Bencana Sulawesi Selatan untuk monitoring banjir dan tanah longsor.
            </p>
          </div>
          <Link
            href="/"
            className="group hidden w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-ink/80 backdrop-blur-md transition hover:border-aurora/40 hover:text-ink lg:inline-flex"
          >
            <FiArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" /> Kembali ke beranda
          </Link>
        </div>

        <main className="animate-fade-up glass-strong w-full rounded-[28px] p-6 [animation-delay:120ms] sm:p-9">{children}</main>
      </div>
    </div>
  );
}
