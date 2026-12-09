import PublicShell from "@/components/PublicShell";

// Layout untuk semua halaman publik di folder (public).
// Nama folder dalam tanda kurung tidak menjadi bagian URL.
export default function PublicLayout({ children }) {
  return <PublicShell>{children}</PublicShell>;
}
