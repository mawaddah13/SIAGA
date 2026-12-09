// Pencatatan log aktivitas dan pembuatan notifikasi internal.
export async function logAktivitas(db, { userId, aksi, entitas, entitasId = null, keterangan }) {
  await db.query(
    `INSERT INTO log_aktivitas (user_id, aksi, entitas, entitas_id, keterangan)
     VALUES ($1, $2, $3, $4, $5)`,
    [userId ?? null, aksi, entitas, entitasId, keterangan]
  );
}

// Kolom preferensi yang dicek untuk setiap tipe notifikasi (whitelist, bukan input pengguna)
const PREF_BY_TIPE = {
  kejadian_baru: "notif_kejadian",
  kejadian_update: "notif_perkembangan",
  risiko: "notif_perkembangan",
  peringatan_baru: "notif_peringatan",
  peringatan_update: "notif_peringatan",
  peringatan_berakhir: "notif_peringatan",
};

export async function kirimNotifikasiWilayah(db, {
  kabupatenIds, kategoriKode, tipe, judul, pesan, link, kejadianId = null, peringatanId = null, actorId = null,
}) {
  const prefCol = PREF_BY_TIPE[tipe] ?? "notif_kejadian";
  const kategoriCol = kategoriKode === "longsor" ? "notif_longsor" : "notif_banjir";

  const { rowCount } = await db.query(
    `INSERT INTO notifikasi (user_id, tipe, judul, pesan, link, kejadian_id, peringatan_id)
     SELECT u.id, $1, $2, $3, $4, $5, $6
     FROM users u
     LEFT JOIN preferensi_notifikasi p ON p.user_id = u.id
     WHERE u.is_active = TRUE
       AND u.id <> COALESCE($7, 0)
       AND (
         u.role = 'admin'
         OR (u.role = 'petugas' AND u.kabupaten_id = ANY($8::int[]))
         OR (u.role = 'masyarakat'
             AND EXISTS (SELECT 1 FROM wilayah_pantauan w
                         WHERE w.user_id = u.id AND w.kabupaten_id = ANY($8::int[]))
             AND COALESCE(p.${prefCol}, TRUE) = TRUE
             AND COALESCE(p.${kategoriCol}, TRUE) = TRUE)
       )`,
    [tipe, judul, pesan, link, kejadianId, peringatanId, actorId, kabupatenIds]
  );
  return rowCount;
}
