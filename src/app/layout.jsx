import { Inter, Lora } from "next/font/google";
import ScrollReveal from "@/components/ScrollReveal";
import "./globals.css";

// Inter: teks isi, tabel, dan formulir. Lora: judul bergaya serif yang elegan.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap", weight: ["400", "500", "600", "700"] });

// Semua halaman membaca data terbaru dari database setiap kali dibuka
export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "SIAGA — Sistem Informasi Ancaman dan Geografis Bencana Sulawesi Selatan",
    template: "%s | SIAGA",
  },
  description:
    "Monitoring, pemetaan tingkat risiko, dan peringatan dini bencana banjir dan tanah longsor di Provinsi Sulawesi Selatan.",
  icons: { icon: "/logo.png" },
};

export const viewport = {
  themeColor: "#06131B",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${lora.variable}`} suppressHydrationWarning>
      <head>
        {/* Menandai bahwa JavaScript aktif, agar animasi muncul-saat-scroll hanya berlaku jika JS berjalan */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh font-sans text-ink antialiased">
        <div className="aurora-bg" aria-hidden="true">
          <div className="aurora-stars" />
        </div>
        {children}
        <ScrollReveal />
      </body>
    </html>
  );
}
