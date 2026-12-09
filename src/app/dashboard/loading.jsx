export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat data">
      <div className="skeleton h-4 w-28 rounded-full" />
      <div className="skeleton mt-3 h-9 w-64 rounded-full" />
      <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="skeleton h-72 rounded-2xl lg:col-span-2" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    </div>
  );
}
