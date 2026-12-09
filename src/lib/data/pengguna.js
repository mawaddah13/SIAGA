// Data pengguna: profil, wilayah pantauan, preferensi notifikasi, dan daftar untuk admin
import { query } from "@/lib/db";
import { PER_PAGE } from "@/lib/constants";

export async function getProfil(userId) {
  const { rows } = await query("SELECT nama, email, no_hp FROM users WHERE id = $1", [userId]);
  return rows[0] ?? null;
}

export async function getPreferensiNotifikasi(userId) {
  const { rows } = await query("SELECT * FROM preferensi_notifikasi WHERE user_id = $1", [userId]);
  return rows[0] ?? null;
}

// Id kabupaten yang dipantau seorang warga
export async function getIdPantauan(userId) {
  const { rows } = await query("SELECT kabupaten_id FROM wilayah_pantauan WHERE user_id = $1", [userId]);
  return rows.map((r) => r.kabupaten_id);
}

export async function isMemantau(userId, kabupatenId) {
  const { rowCount } = await query("SELECT 1 FROM wilayah_pantauan WHERE user_id = $1 AND kabupaten_id = $2", [userId, kabupatenId]);
  return rowCount > 0;
}

// Daftar pengguna untuk admin, dengan pencarian nama/email dan filter peran
export async function listPengguna({ q = "", role = null, page = 1 }) {
  const where = `($1 = '' OR u.nama ILIKE '%' || $1 || '%' OR u.email ILIKE '%' || $1 || '%') AND ($2::text IS NULL OR u.role = $2)`;
  const [list, count] = await Promise.all([
    query(
      `SELECT u.id, u.nama, u.email, u.role, u.no_hp, u.is_active, u.kabupaten_id, u.last_login_at, u.created_at,
              kb.nama AS kabupaten_nama
       FROM users u LEFT JOIN kabupaten kb ON kb.id = u.kabupaten_id
       WHERE ${where}
       ORDER BY u.role, u.nama
       LIMIT $3 OFFSET $4`,
      [q, role, PER_PAGE, (page - 1) * PER_PAGE]
    ),
    query(`SELECT COUNT(*)::int AS total FROM users u WHERE ${where}`, [q, role]),
  ]);
  return { rows: list.rows, total: count.rows[0].total };
}

export async function getPenggunaUntukEdit(id) {
  const { rows } = await query("SELECT id, nama, email, role, no_hp, kabupaten_id FROM users WHERE id = $1", [id]);
  return rows[0] ?? null;
}

// Jumlah akun per peran (ringkasan dashboard admin)
export async function getRingkasanPengguna() {
  const { rows } = await query(
    "SELECT role, COUNT(*)::int AS jumlah, SUM(CASE WHEN is_active THEN 1 ELSE 0 END)::int AS aktif FROM users GROUP BY role"
  );
  return rows;
}

// Admin dan petugas, untuk filter riwayat aktivitas
export async function getStaf() {
  const { rows } = await query("SELECT id, nama, role FROM users WHERE role IN ('admin', 'petugas') ORDER BY nama");
  return rows;
}
