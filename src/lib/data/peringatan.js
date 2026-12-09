// Query data peringatan dini.
import { query, withTransaction } from "@/lib/db";
import { kirimNotifikasiWilayah } from "@/lib/activity";
import { PER_PAGE } from "@/lib/constants";

const COLUMNS = `
  p.id, p.judul, p.deskripsi, p.arahan, p.waktu_terbit, p.berlaku_sampai, p.status,
  p.is_simulasi, p.updated_at, p.created_by,
  kt.kode AS kategori_kode, kt.nama AS kategori_nama,
  tp.kode AS tingkat_kode, tp.nama AS tingkat_nama, tp.urutan AS tingkat_urutan,
  u.nama AS pembuat_nama,
  (SELECT STRING_AGG(kb.nama, ', ' ORDER BY kb.nama)
     FROM peringatan_wilayah pw JOIN kabupaten kb ON kb.id = pw.kabupaten_id
     WHERE pw.peringatan_id = p.id) AS wilayah_nama,
  (SELECT ARRAY_AGG(pw.kabupaten_id)
     FROM peringatan_wilayah pw WHERE pw.peringatan_id = p.id) AS wilayah_ids`;

const FROM = `
  FROM peringatan p
  JOIN kategori_bencana kt  ON kt.id = p.kategori_id
  JOIN tingkat_peringatan tp ON tp.id = p.tingkat_peringatan_id
  JOIN users u              ON u.id = p.created_by`;

/**
 * Peringatan yang sudah lewat masa berlakunya diubah menjadi "berakhir".
 * Dipanggil setiap kali data peringatan ditampilkan, sehingga tidak perlu cron/job terjadwal.
 */
export async function expirePeringatan() {
  const { rows: expired } = await query(
    `SELECT p.id, p.judul, kt.kode AS kategori_kode
     FROM peringatan p JOIN kategori_bencana kt ON kt.id = p.kategori_id
     WHERE p.status = 'aktif' AND p.berlaku_sampai IS NOT NULL AND p.berlaku_sampai <= NOW()`
  );
  if (expired.length === 0) return 0;

  await withTransaction(async (client) => {
    for (const p of expired) {
      const { rowCount } = await client.query(
        `UPDATE peringatan SET status = 'berakhir', updated_at = NOW()
         WHERE id = $1 AND status = 'aktif'`,
        [p.id]
      );
      if (rowCount === 0) continue; // sudah diproses oleh request lain
      const { rows } = await client.query("SELECT kabupaten_id FROM peringatan_wilayah WHERE peringatan_id = $1", [p.id]);
      await kirimNotifikasiWilayah(client, {
        kabupatenIds: rows.map((r) => r.kabupaten_id),
        kategoriKode: p.kategori_kode,
        tipe: "peringatan_berakhir",
        judul: "Peringatan dini berakhir",
        pesan: `Masa berlaku peringatan telah habis: ${p.judul}`,
        link: `/peringatan/${p.id}`,
        peringatanId: p.id,
      });
    }
  });
  return expired.length;
}

export function parsePeringatanFilters(sp = {}) {
  const get = (k) => (typeof sp[k] === "string" ? sp[k].trim() : "");
  const id = (v) => (/^\d{1,9}$/.test(v) ? Number(v) : null);
  const status = get("status");
  return {
    status: ["aktif", "berakhir", "dibatalkan", "riwayat", "semua"].includes(status) ? status : "aktif",
    kategori: ["banjir", "longsor"].includes(get("kategori")) ? get("kategori") : null,
    tingkat: ["waspada", "siaga", "awas"].includes(get("tingkat")) ? get("tingkat") : null,
    kabupaten: id(get("kabupaten")),
    page: Math.max(1, Number(get("page")) || 1),
  };
}

export async function listPeringatan(f, { perPage = PER_PAGE } = {}) {
  const conds = ["TRUE"];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    conds.push(sql.replace("?", `$${params.length}`));
  };

  if (f.status === "riwayat") conds.push("p.status <> 'aktif'");
  else if (f.status !== "semua") add("p.status = ?", f.status);
  if (f.kategori) add("kt.kode = ?", f.kategori);
  if (f.tingkat) add("tp.kode = ?", f.tingkat);
  if (f.kabupaten) {
    add("EXISTS (SELECT 1 FROM peringatan_wilayah x WHERE x.peringatan_id = p.id AND x.kabupaten_id = ?)", f.kabupaten);
  }
  const where = conds.join(" AND ");
  const offset = (f.page - 1) * perPage;

  const [list, count] = await Promise.all([
    query(
      `SELECT ${COLUMNS} ${FROM} WHERE ${where}
       ORDER BY (p.status = 'aktif') DESC, tp.urutan DESC, p.waktu_terbit DESC
       LIMIT ${perPage} OFFSET ${offset}`,
      params
    ),
    query(`SELECT COUNT(*)::int AS total ${FROM} WHERE ${where}`, params),
  ]);
  const total = count.rows[0].total;
  return { rows: list.rows, total, page: f.page, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getPeringatanAktif({ limit = 6, kabupatenId = null } = {}) {
  const { rows } = await query(
    `SELECT ${COLUMNS} ${FROM}
     WHERE p.status = 'aktif'
       AND ($1::int IS NULL OR EXISTS (SELECT 1 FROM peringatan_wilayah x
                                       WHERE x.peringatan_id = p.id AND x.kabupaten_id = $1))
     ORDER BY tp.urutan DESC, p.waktu_terbit DESC
     LIMIT ${Number(limit)}`,
    [kabupatenId]
  );
  return rows;
}

export async function getPeringatanById(id) {
  const { rows } = await query(`SELECT ${COLUMNS}, p.kategori_id, p.tingkat_peringatan_id ${FROM} WHERE p.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function getPeringatanDalamPeriode({ dari, sampai, kategori, kabupaten }) {
  const { rows } = await query(
    `SELECT ${COLUMNS} ${FROM}
     WHERE ($1::date IS NULL OR p.waktu_terbit >= ($1::date)::timestamp AT TIME ZONE 'Asia/Makassar')
       AND ($2::date IS NULL OR p.waktu_terbit < (($2::date) + 1)::timestamp AT TIME ZONE 'Asia/Makassar')
       AND ($3::text IS NULL OR kt.kode = $3)
       AND ($4::int IS NULL OR EXISTS (SELECT 1 FROM peringatan_wilayah x
                                       WHERE x.peringatan_id = p.id AND x.kabupaten_id = $4))
     ORDER BY p.waktu_terbit DESC
     LIMIT 100`,
    [dari, sampai, kategori, kabupaten]
  );
  return rows;
}
