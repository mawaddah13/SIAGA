// Menyimpan baris foto yang menempel pada satu catatan (perkembangan atau penanganan)
export async function simpanBarisFoto(client, { kejadianId, riwayatId = null, penangananId = null, tahap, paths, keterangan = null, waktu = null, userId }) {
  for (const path of paths) {
    await client.query(
      `INSERT INTO dokumentasi (kejadian_id, riwayat_id, penanganan_id, tahap, file_path, keterangan, waktu_foto, diunggah_oleh)
       VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, NOW()), $8)`,
      [kejadianId, riwayatId, penangananId, tahap, path, keterangan, waktu, userId]
    );
  }
}

// Tahap foto mengikuti status kejadian saat foto diunggah
export function tahapDariStatus(status) {
  return status === "selesai" ? "pemulihan" : "penanganan";
}
