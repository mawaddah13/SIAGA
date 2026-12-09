import { cookies } from "next/headers";
import DashboardShell from "@/components/DashboardShell";
import { requireUser } from "@/lib/auth";
import { countUnread } from "@/lib/data/notifikasi";

export const metadata = { title: { default: "Dashboard", template: "%s | Dashboard SIAGA" } };

// Seluruh halaman /dashboard hanya untuk admin dan petugas.
// Setiap halaman & Server Action tetap memeriksa ulang hak aksesnya sendiri.
export default async function DashboardLayout({ children }) {
  const user = await requireUser(["admin", "petugas"], "/dashboard");
  const [unread, store] = await Promise.all([countUnread(user.id), cookies()]);
  // Posisi sidebar (ciut/lebar) diingat lewat cookie agar tidak berkedip saat halaman dimuat
  const collapsed = store.get("siaga_sidebar")?.value === "collapsed";
  return (
    <DashboardShell user={user} unread={unread} initialCollapsed={collapsed}>
      {children}
    </DashboardShell>
  );
}
