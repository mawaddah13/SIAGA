// Log aktivitas admin dan petugas
import { query } from "@/lib/db";
import { PER_PAGE } from "@/lib/constants";

export async function listAktivitas({ entitas = null, userId = null, page = 1 }) {
  const perPage = PER_PAGE * 2;
  const where = "($1::text IS NULL OR l.entitas = $1) AND ($2::int IS NULL OR l.user_id = $2)";
  const [list, count] = await Promise.all([
    query(
      `SELECT l.id, l.aksi, l.entitas, l.entitas_id, l.keterangan, l.created_at, u.nama AS user_nama, u.role AS user_role
       FROM log_aktivitas l LEFT JOIN users u ON u.id = l.user_id
       WHERE ${where}
       ORDER BY l.created_at DESC, l.id DESC
       LIMIT $3 OFFSET $4`,
      [entitas, userId, perPage, (page - 1) * perPage]
    ),
    query(`SELECT COUNT(*)::int AS total FROM log_aktivitas l WHERE ${where}`, [entitas, userId]),
  ]);
  return { rows: list.rows, total: count.rows[0].total };
}

// Aktivitas terbaru selain login, untuk ringkasan dashboard admin
export async function getAktivitasTerbaru(limit = 7) {
  const { rows } = await query(
    `SELECT l.id, l.aksi, l.entitas, l.keterangan, l.created_at, u.nama AS user_nama, u.role AS user_role
     FROM log_aktivitas l LEFT JOIN users u ON u.id = l.user_id
     WHERE l.aksi <> 'login'
     ORDER BY l.created_at DESC LIMIT $1`,
    [limit]
  );
  return rows;
}
