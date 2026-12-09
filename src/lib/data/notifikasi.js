import { query } from "@/lib/db";
import { PER_PAGE } from "@/lib/constants";

export async function countUnread(userId) {
  const { rows } = await query(
    "SELECT COUNT(*)::int AS total FROM notifikasi WHERE user_id = $1 AND is_read = FALSE",
    [userId]
  );
  return rows[0].total;
}

export async function getLatestNotifikasi(userId, limit = 6) {
  const { rows } = await query(
    `SELECT id, tipe, judul, pesan, link, is_read, created_at
     FROM notifikasi WHERE user_id = $1
     ORDER BY created_at DESC, id DESC LIMIT ${Number(limit)}`,
    [userId]
  );
  return rows;
}

export async function listNotifikasi(userId, { page = 1, hanyaBelumDibaca = false } = {}) {
  const offset = (page - 1) * PER_PAGE;
  const [list, count] = await Promise.all([
    query(
      `SELECT id, tipe, judul, pesan, link, is_read, created_at
       FROM notifikasi
       WHERE user_id = $1 AND ($2 = FALSE OR is_read = FALSE)
       ORDER BY created_at DESC, id DESC
       LIMIT ${PER_PAGE} OFFSET ${offset}`,
      [userId, hanyaBelumDibaca]
    ),
    query(
      "SELECT COUNT(*)::int AS total FROM notifikasi WHERE user_id = $1 AND ($2 = FALSE OR is_read = FALSE)",
      [userId, hanyaBelumDibaca]
    ),
  ]);
  const total = count.rows[0].total;
  return { rows: list.rows, total, page, pages: Math.max(1, Math.ceil(total / PER_PAGE)) };
}
