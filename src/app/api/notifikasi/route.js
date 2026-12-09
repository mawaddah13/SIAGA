import { getCurrentUser } from "@/lib/auth";
import { countUnread, getLatestNotifikasi } from "@/lib/data/notifikasi";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sesi berakhir" }, { status: 401 });
  const [unread, items] = await Promise.all([countUnread(user.id), getLatestNotifikasi(user.id, 6)]);
  return Response.json({ unread, items }, { headers: { "Cache-Control": "no-store" } });
}
