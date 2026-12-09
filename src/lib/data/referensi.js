// Data referensi yang sering dipakai di formulir dan filter.
import { query } from "@/lib/db";

export async function getKabupatenList() {
  const { rows } = await query(
    `SELECT id, kode, nama, jenis, ibu_kota,
            latitude::float AS latitude, longitude::float AS longitude
     FROM kabupaten
     ORDER BY nama`
  );
  return rows;
}

export async function getKecamatanList(kabupatenId = null) {
  const { rows } = await query(
    `SELECT id, kabupaten_id, nama
     FROM kecamatan
     WHERE ($1::int IS NULL OR kabupaten_id = $1)
     ORDER BY nama`,
    [kabupatenId]
  );
  return rows;
}

export async function getKategoriList() {
  const { rows } = await query("SELECT id, kode, nama, deskripsi, warna FROM kategori_bencana ORDER BY id");
  return rows;
}

export async function getTingkatRisikoList() {
  const { rows } = await query("SELECT id, kode, nama, urutan, warna, keterangan FROM tingkat_risiko ORDER BY urutan");
  return rows;
}

export async function getTingkatPeringatanList() {
  const { rows } = await query(
    "SELECT id, kode, nama, urutan, warna, keterangan FROM tingkat_peringatan ORDER BY urutan"
  );
  return rows;
}

export async function getReferensiForm() {
  const [kabupaten, kecamatan, kategori, risiko, peringatan] = await Promise.all([
    getKabupatenList(),
    getKecamatanList(),
    getKategoriList(),
    getTingkatRisikoList(),
    getTingkatPeringatanList(),
  ]);
  return { kabupaten, kecamatan, kategori, risiko, peringatan };
}

export async function getInformasiPublik({ onlyPublished = true } = {}) {
  const { rows } = await query(
    `SELECT i.id, i.judul, i.isi, i.tipe, i.is_published, i.created_at, i.updated_at, u.nama AS pembuat_nama
     FROM informasi_publik i
     LEFT JOIN users u ON u.id = i.created_by
     WHERE ($1 = FALSE OR i.is_published = TRUE)
     ORDER BY (i.tipe = 'pengumuman') DESC, i.updated_at DESC`,
    [onlyPublished]
  );
  return rows;
}

// Wilayah pantauan seorang pengguna beserta ringkasan kondisinya
export async function getPantauan(userId) {
  const { rows } = await query(
    `SELECT kb.id, kb.nama,
            (SELECT COUNT(*) FROM kejadian k
              WHERE k.kabupaten_id = kb.id AND k.status <> 'selesai' AND k.diarsipkan_at IS NULL)::int AS kejadian_berjalan,
            (SELECT COUNT(*) FROM peringatan p
              JOIN peringatan_wilayah pw ON pw.peringatan_id = p.id
              WHERE pw.kabupaten_id = kb.id AND p.status = 'aktif')::int AS peringatan_aktif,
            (SELECT MAX(tp.urutan) FROM peringatan p
              JOIN peringatan_wilayah pw ON pw.peringatan_id = p.id
              JOIN tingkat_peringatan tp ON tp.id = p.tingkat_peringatan_id
              WHERE pw.kabupaten_id = kb.id AND p.status = 'aktif') AS peringatan_tertinggi
     FROM wilayah_pantauan wp
     JOIN kabupaten kb ON kb.id = wp.kabupaten_id
     WHERE wp.user_id = $1
     ORDER BY kb.nama`,
    [userId]
  );
  return rows;
}

// Halaman data wilayah (admin): kabupaten beserta jumlah kecamatan dan kejadian
export async function getKabupatenRingkas() {
  const { rows } = await query(
    `SELECT kb.id, kb.kode, kb.nama, kb.jenis, kb.ibu_kota, kb.latitude::float AS latitude, kb.longitude::float AS longitude,
            (SELECT COUNT(*) FROM kecamatan kc WHERE kc.kabupaten_id = kb.id)::int AS jumlah_kecamatan,
            (SELECT COUNT(*) FROM kejadian k WHERE k.kabupaten_id = kb.id)::int AS jumlah_kejadian
     FROM kabupaten kb ORDER BY kb.kode`
  );
  return rows;
}

export async function getKecamatanRingkas(kabupatenId) {
  const { rows } = await query(
    `SELECT kc.id, kc.nama, COUNT(k.id)::int AS jumlah_kejadian
     FROM kecamatan kc LEFT JOIN kejadian k ON k.kecamatan_id = kc.id
     WHERE kc.kabupaten_id = $1
     GROUP BY kc.id, kc.nama ORDER BY kc.nama`,
    [kabupatenId]
  );
  return rows;
}
