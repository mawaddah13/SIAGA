import MapExplorer from "@/components/MapExplorer";
import { getCurrentUser } from "@/lib/auth";
import { getMarkers } from "@/lib/data/kejadian";
import { getKabupatenList } from "@/lib/data/referensi";
import { getIdPantauan } from "@/lib/data/pengguna";

export const metadata = { title: "Peta Persebaran Bencana" };

export default async function PetaPage({ searchParams }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const [markers, kabupaten] = await Promise.all([getMarkers(), getKabupatenList()]);

  const viewer = user ? { role: user.role, pantauan: await getIdPantauan(user.id) } : null;

  const pickParam = (k, allowed) => (allowed.includes(sp[k]) ? sp[k] : undefined);
  const kabupatenParam = kabupaten.some((k) => String(k.id) === sp.kabupaten) ? sp.kabupaten : undefined;

  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-6 pt-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-aurora">Pemetaan geografis</p>
          <h1 className="font-display text-3xl font-semibold">Peta Persebaran Bencana</h1>
        </div>
        <p className="max-w-md text-xs text-muted">
          Klik penanda untuk melihat informasi kejadian. Bentuk lingkaran = banjir, belah ketupat = tanah longsor,
          warna = tingkat risiko. Klik nama wilayah untuk memfokuskan peta.
        </p>
      </div>
      <MapExplorer
        markers={markers}
        kabupaten={kabupaten}
        viewer={viewer}
        initial={{
          kabupaten: kabupatenParam,
          kategori: pickParam("kategori", ["banjir", "longsor"]),
          risiko: pickParam("risiko", ["rendah", "sedang", "tinggi", "ekstrem"]),
          status: pickParam("status", ["berjalan", "aktif", "penanganan", "selesai", "semua"]),
        }}
      />
    </main>
  );
}
