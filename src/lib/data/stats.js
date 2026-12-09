// Statistik untuk dashboard, halaman statistik publik, dan laporan.
// Semua angka dihitung langsung dari tabel kejadian.
import { query } from "@/lib/db";
import { buildKejadianWhere } from "@/lib/filters";

const FROM = `
  FROM kejadian k
  JOIN kategori_bencana kt ON kt.id = k.kategori_id
  JOIN tingkat_risiko tr   ON tr.id = k.tingkat_risiko_id
  JOIN kabupaten kb        ON kb.id = k.kabupaten_id
  JOIN kecamatan kc        ON kc.id = k.kecamatan_id`;

export async function getRingkasan(filters = {}) {
  const { where, params } = buildKejadianWhere({ ...filters, arsip: false });
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total,
            SUM(CASE WHEN kt.kode = 'banjir'  THEN 1 ELSE 0 END)::int AS banjir,
            SUM(CASE WHEN kt.kode = 'longsor' THEN 1 ELSE 0 END)::int AS longsor,
            SUM(CASE WHEN k.status = 'aktif'      THEN 1 ELSE 0 END)::int AS aktif,
            SUM(CASE WHEN k.status = 'penanganan' THEN 1 ELSE 0 END)::int AS penanganan,
            SUM(CASE WHEN k.status = 'selesai'    THEN 1 ELSE 0 END)::int AS selesai,
            COUNT(DISTINCT CASE WHEN k.status <> 'selesai' THEN k.kabupaten_id END)::int AS wilayah_terdampak
     ${FROM} WHERE ${where}`,
    params
  );
  const r = rows[0];
  for (const key of Object.keys(r)) r[key] = r[key] ?? 0;
  return r;
}

export async function getPerRisiko(filters = {}) {
  const { where, params } = buildKejadianWhere({ ...filters, arsip: false, risiko: null });
  const { rows } = await query(
    `SELECT t.kode, t.nama, t.warna, t.urutan, COUNT(x.id)::int AS jumlah
     FROM tingkat_risiko t
     LEFT JOIN (SELECT k.id, k.tingkat_risiko_id ${FROM} WHERE ${where}) x ON x.tingkat_risiko_id = t.id
     GROUP BY t.id
     ORDER BY t.urutan`,
    params
  );
  return rows;
}

export async function getPerStatus(filters = {}) {
  const r = await getRingkasan({ ...filters, status: null });
  return [
    { kode: "aktif", nama: "Aktif", jumlah: r.aktif },
    { kode: "penanganan", nama: "Dalam penanganan", jumlah: r.penanganan },
    { kode: "selesai", nama: "Selesai", jumlah: r.selesai },
  ];
}

export async function getPerKabupaten(filters = {}, { limit = 24, includeZero = false } = {}) {
  const { where, params } = buildKejadianWhere({ ...filters, arsip: false });
  const { rows } = await query(
    `SELECT kb.id, kb.nama,
            COUNT(x.id)::int AS jumlah,
            SUM(CASE WHEN x.kategori_kode = 'banjir'  THEN 1 ELSE 0 END)::int AS banjir,
            SUM(CASE WHEN x.kategori_kode = 'longsor' THEN 1 ELSE 0 END)::int AS longsor,
            SUM(CASE WHEN x.status <> 'selesai' THEN 1 ELSE 0 END)::int AS berjalan
     FROM kabupaten kb
     LEFT JOIN (SELECT k.id, k.kabupaten_id, k.status, kt.kode AS kategori_kode ${FROM} WHERE ${where}) x
            ON x.kabupaten_id = kb.id
     GROUP BY kb.id, kb.nama
     ${includeZero ? "" : "HAVING COUNT(x.id) > 0"}
     ORDER BY jumlah DESC, kb.nama
     LIMIT ${Number(limit)}`,
    params
  );
  return rows;
}

export async function getPerKecamatan(filters = {}, { limit = 15 } = {}) {
  const { where, params } = buildKejadianWhere({ ...filters, arsip: false });
  const { rows } = await query(
    `SELECT kc.id, kc.nama, kb.nama AS kabupaten_nama, COUNT(*)::int AS jumlah
     ${FROM} WHERE ${where}
     GROUP BY kc.id, kc.nama, kb.nama
     ORDER BY jumlah DESC, kc.nama
     LIMIT ${Number(limit)}`,
    params
  );
  return rows;
}

/**
 * Jumlah kejadian per bulan. Bulan tanpa kejadian tetap ditampilkan (nilai 0).
 * Jika filter tanggal kosong, dipakai 12 bulan terakhir.
 */
export async function getPerBulan(filters = {}) {
  const now = new Date();
  const end = filters.sampai ? new Date(`${filters.sampai}T00:00:00+08:00`) : now;
  const start = filters.dari
    ? new Date(`${filters.dari}T00:00:00+08:00`)
    : new Date(end.getFullYear(), end.getMonth() - 11, 1);

  const f = { ...filters, arsip: false, dari: filters.dari ?? toDate(start), sampai: filters.sampai ?? null };
  const { where, params } = buildKejadianWhere(f);
  const { rows } = await query(
    `SELECT TO_CHAR(k.waktu_kejadian AT TIME ZONE 'Asia/Makassar', 'YYYY-MM') AS bulan,
            SUM(CASE WHEN kt.kode = 'banjir'  THEN 1 ELSE 0 END)::int AS banjir,
            SUM(CASE WHEN kt.kode = 'longsor' THEN 1 ELSE 0 END)::int AS longsor
     ${FROM} WHERE ${where}
     GROUP BY bulan ORDER BY bulan`,
    params
  );

  // Lengkapi bulan yang kosong (maksimal 36 bulan agar grafik tetap terbaca)
  const map = new Map(rows.map((r) => [r.bulan, r]));
  const result = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  while (cursor <= end && result.length < 36) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    const row = map.get(key);
    result.push({
      bulan: key,
      label: new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" }).format(cursor),
      banjir: row?.banjir ?? 0,
      longsor: row?.longsor ?? 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return result;
}

function toDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Kabupaten yang memiliki kejadian belum selesai
export async function getWilayahAktif(limit = 8) {
  const { rows } = await query(
    `SELECT kb.id, kb.nama, kb.latitude::float AS latitude, kb.longitude::float AS longitude,
            COUNT(*)::int AS jumlah,
            SUM(CASE WHEN kt.kode = 'banjir'  THEN 1 ELSE 0 END)::int AS banjir,
            SUM(CASE WHEN kt.kode = 'longsor' THEN 1 ELSE 0 END)::int AS longsor,
            MAX(tr.urutan) AS risiko_max,
            MAX(k.waktu_kejadian) AS terakhir
     ${FROM}
     WHERE k.diarsipkan_at IS NULL AND k.status <> 'selesai'
     GROUP BY kb.id
     ORDER BY risiko_max DESC, jumlah DESC
     LIMIT ${Number(limit)}`
  );
  return rows;
}

// Perbandingan dengan periode sebelumnya yang panjangnya sama
export async function getPerbandinganPeriode(filters) {
  if (!filters.dari || !filters.sampai) return null;
  const dari = new Date(`${filters.dari}T00:00:00Z`);
  const sampai = new Date(`${filters.sampai}T00:00:00Z`);
  const hari = Math.round((sampai - dari) / 86400000) + 1;
  if (hari <= 0) return null;
  const prevSampai = new Date(dari.getTime() - 86400000);
  const prevDari = new Date(prevSampai.getTime() - (hari - 1) * 86400000);
  const iso = (d) => d.toISOString().slice(0, 10);

  const [sekarang, sebelum] = await Promise.all([
    getRingkasan(filters),
    getRingkasan({ ...filters, dari: iso(prevDari), sampai: iso(prevSampai) }),
  ]);
  return { hari, sekarang, sebelum, prevDari: iso(prevDari), prevSampai: iso(prevSampai) };
}

// Ringkasan risiko per wilayah + data pendukung saran sistem
export async function getRisikoWilayah({ kategori = null, kabupatenId = null } = {}) {
  const { rows } = await query(
    `SELECT kb.id AS kabupaten_id, kb.nama AS kabupaten_nama,
            kt.id AS kategori_id, kt.kode AS kategori_kode, kt.nama AS kategori_nama,
            rw.id, rw.deskripsi, rw.faktor, rw.updated_at,
            tr.kode AS risiko_kode, tr.nama AS risiko_nama, tr.urutan AS risiko_urutan,
            u.nama AS pengubah_nama,
            (SELECT COUNT(*) FROM kejadian k
              WHERE k.kabupaten_id = kb.id AND k.kategori_id = kt.id AND k.diarsipkan_at IS NULL
                AND k.waktu_kejadian >= NOW() - INTERVAL '12 months')::int AS jumlah_12_bulan,
            (SELECT COUNT(*) FROM kejadian k
              WHERE k.kabupaten_id = kb.id AND k.kategori_id = kt.id AND k.diarsipkan_at IS NULL
                AND k.status <> 'selesai')::int AS jumlah_berjalan,
            (SELECT COALESCE(MAX(t.urutan), 0) FROM kejadian k JOIN tingkat_risiko t ON t.id = k.tingkat_risiko_id
              WHERE k.kabupaten_id = kb.id AND k.kategori_id = kt.id AND k.diarsipkan_at IS NULL
                AND k.status <> 'selesai')::int AS risiko_aktif_urutan
     FROM kabupaten kb
     CROSS JOIN kategori_bencana kt
     LEFT JOIN risiko_wilayah rw ON rw.kabupaten_id = kb.id AND rw.kategori_id = kt.id
     LEFT JOIN tingkat_risiko tr ON tr.id = rw.tingkat_risiko_id
     LEFT JOIN users u ON u.id = rw.updated_by
     WHERE ($1::text IS NULL OR kt.kode = $1) AND ($2::int IS NULL OR kb.id = $2)
     ORDER BY kb.nama, kt.id`,
    [kategori, kabupatenId]
  );
  return rows;
}

export async function getRiwayatRisikoWilayah(limit = 10) {
  const { rows } = await query(
    `SELECT h.id, h.faktor, h.created_at, kb.nama AS kabupaten_nama, kt.nama AS kategori_nama,
            tl.nama AS tingkat_lama, tb.nama AS tingkat_baru, tb.kode AS tingkat_baru_kode, u.nama AS user_nama
     FROM risiko_wilayah_riwayat h
     JOIN risiko_wilayah rw ON rw.id = h.risiko_wilayah_id
     JOIN kabupaten kb ON kb.id = rw.kabupaten_id
     JOIN kategori_bencana kt ON kt.id = rw.kategori_id
     JOIN tingkat_risiko tb ON tb.id = h.tingkat_baru_id
     LEFT JOIN tingkat_risiko tl ON tl.id = h.tingkat_lama_id
     LEFT JOIN users u ON u.id = h.user_id
     ORDER BY h.created_at DESC
     LIMIT ${Number(limit)}`
  );
  return rows;
}
