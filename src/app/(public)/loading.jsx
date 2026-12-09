// Ditampilkan otomatis oleh Next.js saat data halaman sedang diambil.
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Memuat data">
      <div className="skeleton h-4 w-32 rounded-full" />
      <div className="skeleton mt-3 h-10 w-72 rounded-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
      </div>
      <div className="skeleton mt-6 h-80 rounded-2xl" />
    </div>
  );
}
