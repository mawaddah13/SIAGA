import MapExplorer from "@/components/MapExplorer";
import { requireUser } from "@/lib/auth";
import { getMarkers } from "@/lib/data/kejadian";
import { getKabupatenList } from "@/lib/data/referensi";

export const metadata = { title: "Peta Kejadian" };

export default async function DashboardPetaPage() {
  const user = await requireUser(["admin", "petugas"]);
  const [markers, kabupaten] = await Promise.all([getMarkers(), getKabupatenList()]);
  return (
    <>
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-aurora">Pemetaan GIS</p>
        <h1 className="font-display text-3xl font-semibold">Peta Kejadian</h1>
      </div>
      <MapExplorer
        markers={markers}
        kabupaten={kabupaten}
        viewer={{ role: user.role, pantauan: [] }}
        detailBase="/dashboard/kejadian"
        initial={{ kabupaten: user.role === "petugas" ? String(user.kabupaten_id) : undefined }}
      />
    </>
  );
}
