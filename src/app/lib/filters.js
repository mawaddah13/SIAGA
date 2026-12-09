// Membaca filter dari URL (searchParams) lalu menyusun klausa where berparameter.
// Hanya nilai yang lolos pemeriksaan yang dipakai, sisanya diabaikan.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const toId = (v) => (/^\d{1,9}$/.test(v ?? "") ? Number(v) : null);
const pick = (v, allowed) => (allowed.includes(v) ? v : null);

export function parseKejadianFilters(sp = {}) {
  const get = (k) => (typeof sp[k] === "string" ? sp[k].trim() : "");
  return {
    q: get("q").slice(0, 100) || null,
    kategori: pick(get("kategori"), ["banjir", "longsor"]),
    kabupaten: toId(get("kabupaten")),
    kecamatan: toId(get("kecamatan")),
    risiko: pick(get("risiko"), ["rendah", "sedang", "tinggi", "ekstrem"]),
    status: pick(get("status"), ["aktif", "penanganan", "selesai", "berjalan"]),
    dari: DATE_RE.test(get("dari")) ? get("dari") : null,
    sampai: DATE_RE.test(get("sampai")) ? get("sampai") : null,
    arsip: get("arsip") === "1",
    sort: pick(get("sort"), ["terbaru", "terlama", "risiko", "wilayah"]) ?? "terbaru",
    page: Math.max(1, Math.min(10000, Number(get("page")) || 1)),
  };
}

/**
 * Menyusun where untuk tabel kejadian (alias k) yang sudah di-JOIN dengan
 * kategori_bencana (kt) dan tingkat_risiko (tr).
 * Mengembalikan { where, params } yang siap dipakai di query.
 */
export function buildKejadianWhere(f, startIndex = 1) {
  const conds = [];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    // setiap "?" diganti nomor parameter yang sama, mis. $3
    conds.push(sql.replaceAll("?", `$${startIndex + params.length - 1}`));
  };

  conds.push(f.arsip ? "k.diarsipkan_at IS NOT NULL" : "k.diarsipkan_at IS NULL");
  if (f.q) add("(k.judul ILIKE ? OR k.deskripsi ILIKE ? OR k.alamat ILIKE ?)", `%${f.q}%`);
  if (f.kategori) add("kt.kode = ?", f.kategori);
  if (f.kabupaten) add("k.kabupaten_id = ?", f.kabupaten);
  if (f.kecamatan) add("k.kecamatan_id = ?", f.kecamatan);
  if (f.risiko) add("tr.kode = ?", f.risiko);
  if (f.status === "berjalan") conds.push("k.status <> 'selesai'");
  else if (f.status) add("k.status = ?", f.status);
  // tanggal dibaca sebagai tanggal WITA
  if (f.dari) add("k.waktu_kejadian >= (?::date)::timestamp AT TIME ZONE 'Asia/Makassar'", f.dari);
  if (f.sampai) add("k.waktu_kejadian < ((?::date) + 1)::timestamp AT TIME ZONE 'Asia/Makassar'", f.sampai);

  return { where: conds.join(" AND "), params };
}

export const SORT_SQL = {
  terbaru: "k.waktu_kejadian DESC",
  terlama: "k.waktu_kejadian ASC",
  risiko: "tr.urutan DESC, k.waktu_kejadian DESC",
  wilayah: "kb.nama ASC, k.waktu_kejadian DESC",
};

// Membuat query string baru dari filter saat ini (untuk pagination/tautan).
export function toQueryString(sp, changes = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...sp, ...changes })) {
    if (value !== undefined && value !== null && value !== "" && typeof value === "string") params.set(key, value);
    else if (typeof value === "number") params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
