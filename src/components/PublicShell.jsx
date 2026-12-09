import Navbar from "./Navbar";
import { Footer } from "./shared";
import { getCurrentUser } from "@/lib/auth";
import { countUnread } from "@/lib/data/notifikasi";

// Kerangka halaman publik: navbar di atas, footer di bawah.
export default async function PublicShell({ children }) {
  const user = await getCurrentUser();
  const unread = user ? await countUnread(user.id) : 0;
  return (
    <>
      <Navbar user={user} unread={unread} />
      <div className="min-h-dvh">{children}</div>
      <Footer />
    </>
  );
}
