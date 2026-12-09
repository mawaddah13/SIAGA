// Query data kejadian bencana.
import { query } from "@/lib/db";
import { buildKejadianWhere, SORT_SQL } from "@/lib/filters";
import { PER_PAGE } from "@/lib/constants";

// JOIN standar yang dipakai hampir semua query kejadian
const FROM_KEJADIAN = `
  FROM kejadian k
  JOIN kategori_bencana kt ON kt.id = k.kategori_id
  JOIN tingkat_risiko tr   ON tr.id = k.tingkat_risiko_id
  JOIN kabupaten kb        ON kb.id = k.kabupaten_id
  JOIN kecamatan kc        ON kc.id = k.kecamatan_id`;

const LIST_COLUMNS = `
  k.id, k.judul, k.status, k.waktu_kejadian, k.is_simulasi, k.diarsipkan_at,
  k.kabupaten_id, k.desa_kelurahan, k.wilayah_terdampak, k.updated_at,
  k.latitude::float AS latitude, k.longitude::float AS longitude,
  kt.kode AS kategori_kode, kt.nama AS kategori_nama,
  tr.kode AS risiko_kode, tr.nama AS risiko_nama, tr.urutan AS risiko_urutan,
  kb.nama AS kabupaten_nama, kc.nama AS kecamatan_nama`;

export async function listKejadian(filters, { perPage = PER_PAGE } = {}) {
  const { where, params } = buildKejadianWhere(filters);
  const orderBy = SORT_SQL[filters.sort] ?? SORT_SQL.terbaru;
  const offset = (filters.page - 1) * perPage;

  const [list, count] = await Promise.all([
    query(
      `SELECT ${LIST_COLUMNS}, u.nama AS pencatat_nama
       ${FROM_KEJADIAN}
       JOIN users u ON u.id = k.created_by
       WHERE ${where}
       ORDER BY ${orderBy}
       LIMIT ${perPage} OFFSET ${offset}`,
      params
    ),
    query(`SELECT COUNT(*)::int AS total ${FROM_KEJADIAN} WHERE ${where}`, params),
  ]);

  const total = count.rows[0].total;
  return { rows: list.rows, total, page: filters.page, pages: Math.max(1, Math.ceil(total / perPage)) };
}

// Data ringkas untuk penanda peta (tidak termasuk kejadian yang diarsipkan)
export async function getMarkers({ kabupatenId = null, limit = 2000 } = {}) {
  const { rows } = await query(
    `SELECT ${LIST_COLUMNS}
     ${FROM_KEJADIAN}
     WHERE k.diarsipkan_at IS NULL AND ($1::int IS NULL OR k.kabupaten_id = $1)
     ORDER BY k.waktu_kejadian DESC
     LIMIT ${Number(limit)}`,
    [kabupatenId]
  );
  return rows;
}

export async function getKejadianById(id, { includeArchived = false } = {}) {
  const { rows } = await query(
    `SELECT k.*, k.latitude::float AS latitude, k.longitude::float AS longitude,
            kt.kode AS kategori_kode, kt.nama AS kategori_nama,
            tr.kode AS risiko_kode, tr.nama AS risiko_nama, tr.urutan AS risiko_urutan,
            kb.nama AS kabupaten_nama, kc.nama AS kecamatan_nama,
            pencatat.nama AS pencatat_nama, pengubah.nama AS pengubah_nama,
            db.ketinggian_air_cm, db.kondisi_genangan, db.jumlah_wilayah_terdampak, db.dampak_masyarakat,
            dl.kondisi_longsoran, dl.material, dl.dampak_sekitar,
            COALESCE(db.luas_terdampak_ha, dl.luas_terdampak_ha)::float AS luas_terdampak_ha,
            COALESCE(db.akses_jalan, dl.akses_jalan) AS akses_jalan
     ${FROM_KEJADIAN}
     JOIN users pencatat      ON pencatat.id = k.created_by
     LEFT JOIN users pengubah ON pengubah.id = k.updated_by
     LEFT JOIN detail_banjir db  ON db.kejadian_id = k.id
     LEFT JOIN detail_longsor dl ON dl.kejadian_id = k.id
     WHERE k.id = $1 AND ($2 OR k.diarsipkan_at IS NULL)`,
    [id, includeArchived]
  );
  return rows[0] ?? null;
}

export async function getRiwayatKejadian(kejadianId) {
  const { rows } = await query(
    `SELECT r.id, r.jenis, r.status_lama, r.status_baru, r.keterangan, r.created_at,
            rl.nama AS risiko_lama, rb.nama AS risiko_baru, rb.kode AS risiko_baru_kode,
            u.nama AS user_nama, u.role AS user_role
     FROM kejadian_riwayat r
     LEFT JOIN tingkat_risiko rl ON rl.id = r.risiko_lama_id
     LEFT JOIN tingkat_risiko rb ON rb.id = r.risiko_baru_id
     LEFT JOIN users u ON u.id = r.user_id
     WHERE r.kejadian_id = $1
     ORDER BY r.created_at DESC, r.id DESC`,
    [kejadianId]
  );
  return rows;
}

export async function getKejadianTerbaru(limit = 5, kabupatenId = null) {
  const { rows } = await query(
    `SELECT ${LIST_COLUMNS}
     ${FROM_KEJADIAN}
     WHERE k.diarsipkan_at IS NULL AND ($1::int IS NULL OR k.kabupaten_id = $1)
     ORDER BY k.waktu_kejadian DESC
     LIMIT ${Number(limit)}`,
    [kabupatenId]
  );
  return rows;
}

// Foto dokumentasi satu kejadian, urut waktu pengambilan
export async function getDokumentasi(kejadianId) {
  const { rows } = await query(
    `SELECT d.id, d.tahap, d.file_path, d.keterangan, d.waktu_foto, d.riwayat_id, d.penanganan_id,
            u.nama AS pengunggah_nama, u.role AS pengunggah_role, p.jenis AS penanganan_jenis
     FROM dokumentasi d
     LEFT JOIN users u ON u.id = d.diunggah_oleh
     LEFT JOIN penanganan p ON p.id = d.penanganan_id
     WHERE d.kejadian_id = $1
     ORDER BY d.waktu_foto ASC, d.id ASC`,
    [kejadianId]
  );
  return rows;
}

// Catatan penanganan satu kejadian, urut waktu (terbaru di atas)
export async function getPenanganan(kejadianId) {
  const { rows } = await query(
    `SELECT p.id, p.waktu, p.jenis, p.uraian, p.pelaksana, p.created_at,
            u.nama AS user_nama
     FROM penanganan p
     LEFT JOIN users u ON u.id = p.user_id
     WHERE p.kejadian_id = $1
     ORDER BY p.waktu DESC, p.id DESC`,
    [kejadianId]
  );
  return rows;
}

// Data dampak (korban, pengungsi, kerusakan). Bisa null untuk kejadian lama.
export async function getDampak(kejadianId) {
  const { rows } = await query(
    `SELECT d.*, u.nama AS pengubah_nama
     FROM dampak_kejadian d
     LEFT JOIN users u ON u.id = d.updated_by
     WHERE d.kejadian_id = $1`,
    [kejadianId]
  );
  return rows[0] ?? null;
}
