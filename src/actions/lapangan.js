"use server";
// Foto, penanganan, dan data dampak. Admin semua wilayah, petugas hanya wilayahnya.
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db";
import { authorizeAction, canManageKabupaten } from "@/lib/auth";
import { createValidator, parseId } from "@/lib/validation";
import { checkFotoList, saveFotoList, deleteFoto } from "@/lib/upload";
import { logAktivitas, kirimNotifikasiWilayah } from "@/lib/activity";
import { JENIS_PENANGANAN, MAKS_FOTO_PER_UNGGAH } from "@/lib/constants";
import { simpanBarisFoto, tahapDariStatus } from "@/lib/dokumentasi";
import { kodeKejadian } from "@/lib/format";

const JENIS = Object.keys(JENIS_PENANGANAN);

// Mengambil kejadian lalu memastikan pengguna berhak mengelolanya
async function ambilKejadianUntukDikelola(user, id) {
  if (!id) return { error: "Kejadian tidak ditemukan." };
  const { rows } = await query(
    `SELECT k.id, k.judul, k.kabupaten_id, k.waktu_kejadian, k.status, kt.kode AS kategori_kode
     FROM kejadian k JOIN kategori_bencana kt ON kt.id = k.kategori_id
     WHERE k.id = $1 AND k.diarsipkan_at IS NULL`,
    [id]
  );
  const k = rows[0];
  if (!k) return { error: "Kejadian tidak ditemukan atau sudah diarsipkan." };
  if (!canManageKabupaten(user, k.kabupaten_id)) {
    return { error: "Kejadian ini berada di luar wilayah tugas Anda, sehingga hanya dapat dilihat." };
  }
  return { k };
}

// Waktu laporan harus masuk akal: tidak di masa depan dan tidak jauh sebelum kejadian
function cekWaktu(v, name, label, waktu, k) {
  if (!waktu) return;
  if (waktu.getTime() > Date.now() + 5 * 60 * 1000) v.fail(name, `${label} tidak boleh di masa depan.`);
  else if (waktu.getTime() < new Date(k.waktu_kejadian).getTime() - 24 * 60 * 60 * 1000) {
    v.fail(name, `${label} tidak boleh lebih dari 1 hari sebelum waktu kejadian.`);
  }
}

function segarkan(id) {
  revalidatePath("/", "layout");
  revalidatePath(`/kejadian/${id}`);
  revalidatePath(`/dashboard/kejadian/${id}`);
}

// File dihapus dari disk hanya bila tidak dipakai baris dokumentasi lain
async function hapusFileJikaTidakDipakai(paths) {
  for (const path of paths) {
    const { rows } = await query("SELECT COUNT(*)::int AS n FROM dokumentasi WHERE file_path = $1", [path]);
    if (rows[0].n === 0) await deleteFoto(path);
  }
}

// Alamat kembali setelah hapus foto: halaman detail atau halaman ubah kejadian ini saja
function alamatKembali(formData, id) {
  const ke = String(formData.get("kembali") ?? "");
  return ke === `/dashboard/kejadian/${id}/edit` ? ke : `/dashboard/kejadian/${id}`;
}

// foto tambahan dari halaman ubah kejadian (masuk ke riwayat sebagai catatan foto)
export async function tambahDokumentasi(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const { k, error } = await ambilKejadianUntukDikelola(user, parseId(formData.get("kejadian_id")));
  if (error) return { message: error, type: "error" };

  const v = createValidator(formData);
  const keterangan = v.text("keterangan", "Keterangan foto", { max: 300 });
  const { error: fotoError, files } = checkFotoList(formData.getAll("foto"), { max: MAKS_FOTO_PER_UNGGAH });
  if (fotoError) v.fail("foto", fotoError);
  else if (files.length === 0) v.fail("foto", "Pilih minimal satu foto.");
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  let paths = [];
  try {
    paths = await saveFotoList(files, "dokumentasi");
  } catch {
    return { errors: { foto: "Salah satu file rusak atau bukan gambar yang valid." }, type: "error" };
  }

  try {
    await withTransaction(async (client) => {
      const ket = keterangan || `${paths.length} foto dokumentasi ditambahkan.`;
      const r = await client.query(
        "INSERT INTO kejadian_riwayat (kejadian_id, jenis, keterangan, user_id) VALUES ($1, 'foto', $2, $3) RETURNING id",
        [k.id, ket, user.id]
      );
      await simpanBarisFoto(client, { kejadianId: k.id, riwayatId: r.rows[0].id, tahap: tahapDariStatus(k.status), paths, keterangan, userId: user.id });
      await logAktivitas(client, { userId: user.id, aksi: "dokumentasi", entitas: "kejadian", entitasId: k.id, keterangan: `${kodeKejadian(k.id)}: ${paths.length} foto ditambahkan` });
    });
  } catch (err) {
    await Promise.all(paths.map((p) => deleteFoto(p)));
    console.error("[tambahDokumentasi]", err);
    return { message: "Gagal menyimpan foto. Coba lagi beberapa saat.", type: "error" };
  }

  segarkan(k.id);
  revalidatePath(`/dashboard/kejadian/${k.id}/edit`);
  return { ok: true, message: `${paths.length} foto berhasil ditambahkan.`, type: "success", resetKey: Date.now() };
}

// hanya keterangan foto yang bisa diubah
export async function ubahDokumentasi(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const id = parseId(formData.get("id"));
  const { rows } = await query("SELECT id, kejadian_id FROM dokumentasi WHERE id = $1", [id]);
  if (!rows[0]) return { message: "Foto tidak ditemukan.", type: "error" };
  const { k, error } = await ambilKejadianUntukDikelola(auth.user, rows[0].kejadian_id);
  if (error) return { message: error, type: "error" };

  const v = createValidator(formData);
  const keterangan = v.text("keterangan", "Keterangan foto", { max: 300 });
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  await withTransaction(async (client) => {
    await client.query("UPDATE dokumentasi SET keterangan = $1 WHERE id = $2", [keterangan, id]);
    await logAktivitas(client, { userId: auth.user.id, aksi: "ubah", entitas: "dokumentasi", entitasId: id, keterangan: `Mengubah keterangan foto ${kodeKejadian(k.id)}` });
  });
  segarkan(k.id);
  revalidatePath(`/dashboard/kejadian/${k.id}/edit`);
  return { ok: true, message: "Keterangan foto disimpan.", type: "success", resetKey: Date.now() };
}

export async function hapusDokumentasi(formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  const { rows } = await query("SELECT id, kejadian_id, file_path FROM dokumentasi WHERE id = $1", [id]);
  const foto = rows[0];
  if (!foto) redirect("/dashboard/kejadian");
  const { k, error } = await ambilKejadianUntukDikelola(auth.user, foto.kejadian_id);
  if (error) redirect(`/dashboard/kejadian/${foto.kejadian_id}?pesan=tidak-diizinkan`);

  await withTransaction(async (client) => {
    await client.query("DELETE FROM dokumentasi WHERE id = $1", [id]);
    await logAktivitas(client, { userId: auth.user.id, aksi: "hapus", entitas: "dokumentasi", entitasId: id, keterangan: `Menghapus foto dokumentasi ${kodeKejadian(k.id)}` });
  });
  await hapusFileJikaTidakDipakai([foto.file_path]);
  segarkan(k.id);
  revalidatePath(`/dashboard/kejadian/${k.id}/edit`);
  redirect(`${alamatKembali(formData, k.id)}?pesan=foto-dihapus`);
}

// catatan penanganan
export async function tambahPenanganan(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const { k, error } = await ambilKejadianUntukDikelola(user, parseId(formData.get("kejadian_id")));
  if (error) return { message: error, type: "error" };

  const v = createValidator(formData);
  const jenis = v.oneOf("jenis", "Jenis penanganan", JENIS, { required: true });
  const waktu = v.datetime("waktu", "Waktu penanganan", { required: true });
  cekWaktu(v, "waktu", "Waktu penanganan", waktu, k);
  const uraian = v.text("uraian", "Uraian penanganan", { required: true, min: 15, max: 2000 });
  const pelaksana = v.text("pelaksana", "Pelaksana", { required: true, min: 3, max: 200 });
  const { error: fotoError, files } = checkFotoList(formData.getAll("foto"), { max: MAKS_FOTO_PER_UNGGAH });
  if (fotoError) v.fail("foto", fotoError);
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  let paths = [];
  try {
    paths = await saveFotoList(files, "dokumentasi");
  } catch {
    return { errors: { foto: "Salah satu file rusak atau bukan gambar yang valid." }, type: "error" };
  }

  try {
    await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO penanganan (kejadian_id, waktu, jenis, uraian, pelaksana, user_id)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [k.id, waktu, jenis, uraian, pelaksana, user.id]
      );
      const penangananId = rows[0].id;
      await simpanBarisFoto(client, { kejadianId: k.id, penangananId, tahap: tahapDariStatus(k.status), paths, waktu, userId: user.id });
      const ringkas = uraian.length > 140 ? `${uraian.slice(0, 140)}…` : uraian;
      await client.query(
        "INSERT INTO kejadian_riwayat (kejadian_id, jenis, keterangan, user_id, created_at) VALUES ($1, 'penanganan', $2, $3, NOW())",
        [k.id, `${JENIS_PENANGANAN[jenis]}: ${ringkas}`, user.id]
      );
      await logAktivitas(client, { userId: user.id, aksi: "penanganan", entitas: "kejadian", entitasId: k.id, keterangan: `${kodeKejadian(k.id)} — ${JENIS_PENANGANAN[jenis]}: ${ringkas}` });
      await kirimNotifikasiWilayah(client, {
        kabupatenIds: [k.kabupaten_id],
        kategoriKode: k.kategori_kode,
        tipe: "kejadian_update",
        judul: `Penanganan: ${JENIS_PENANGANAN[jenis]}`,
        pesan: `${k.judul} — ${ringkas}`,
        link: `/kejadian/${k.id}`,
        kejadianId: k.id,
        actorId: user.id,
      });
    });
  } catch (err) {
    await Promise.all(paths.map((p) => deleteFoto(p)));
    console.error("[tambahPenanganan]", err);
    return { message: "Gagal menyimpan catatan penanganan.", type: "error" };
  }

  segarkan(k.id);
  return { ok: true, message: "Catatan penanganan berhasil disimpan.", type: "success", resetKey: Date.now() };
}

export async function hapusPenanganan(formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  const { rows } = await query("SELECT id, kejadian_id, jenis, uraian FROM penanganan WHERE id = $1", [id]);
  const p = rows[0];
  if (!p) redirect("/dashboard/kejadian");
  const { k, error } = await ambilKejadianUntukDikelola(auth.user, p.kejadian_id);
  if (error) redirect(`/dashboard/kejadian/${p.kejadian_id}?pesan=tidak-diizinkan`);

  let fotoLama = [];
  await withTransaction(async (client) => {
    // Foto milik catatan ini ikut dihapus
    const del = await client.query("DELETE FROM dokumentasi WHERE penanganan_id = $1 RETURNING file_path", [id]);
    fotoLama = del.rows.map((r) => r.file_path);
    await client.query("DELETE FROM penanganan WHERE id = $1", [id]);
    await client.query(
      "INSERT INTO kejadian_riwayat (kejadian_id, jenis, keterangan, user_id) VALUES ($1, 'penanganan', $2, $3)",
      [k.id, `Catatan penanganan dihapus: ${JENIS_PENANGANAN[p.jenis]} — ${p.uraian.slice(0, 100)}`, auth.user.id]
    );
    await logAktivitas(client, { userId: auth.user.id, aksi: "hapus", entitas: "penanganan", entitasId: id, keterangan: `Menghapus catatan penanganan ${kodeKejadian(k.id)}` });
  });
  await hapusFileJikaTidakDipakai(fotoLama);
  segarkan(k.id);
  redirect(`/dashboard/kejadian/${k.id}?pesan=penanganan-dihapus#penanganan`);
}

// data dampak
const ANGKA = [
  ["meninggal", "Meninggal dunia"],
  ["hilang", "Hilang"],
  ["luka", "Luka-luka"],
  ["mengungsi_jiwa", "Mengungsi (jiwa)"],
  ["terdampak_kk", "Terdampak (KK)"],
  ["terdampak_jiwa", "Terdampak (jiwa)"],
  ["rumah_terendam", "Rumah terendam"],
  ["rumah_rusak_ringan", "Rumah rusak ringan"],
  ["rumah_rusak_sedang", "Rumah rusak sedang"],
  ["rumah_rusak_berat", "Rumah rusak berat"],
];

export async function simpanDampak(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const { k, error } = await ambilKejadianUntukDikelola(user, parseId(formData.get("kejadian_id")));
  if (error) return { message: error, type: "error" };

  const v = createValidator(formData);
  const d = {};
  for (const [key, label] of ANGKA) d[key] = v.int(key, label, { min: 0, max: 1000000 }) ?? 0;
  d.fasilitas_umum = v.text("fasilitas_umum", "Fasilitas umum terdampak", { max: 500 });
  d.posko_pengungsian = v.text("posko_pengungsian", "Lokasi posko pengungsian", { max: 200 });
  d.kebutuhan_mendesak = v.text("kebutuhan_mendesak", "Kebutuhan mendesak", { max: 500 });

  // Pemeriksaan logis antarangka
  if (d.terdampak_kk > 0 && d.terdampak_jiwa > 0 && d.terdampak_jiwa < d.terdampak_kk) {
    v.fail("terdampak_jiwa", "Jumlah jiwa terdampak tidak mungkin lebih kecil dari jumlah KK.");
  }
  if (d.terdampak_jiwa > 0 && d.mengungsi_jiwa > d.terdampak_jiwa) {
    v.fail("mengungsi_jiwa", "Jumlah pengungsi tidak boleh melebihi jumlah jiwa terdampak.");
  }
  if (d.mengungsi_jiwa > 0 && !d.posko_pengungsian) {
    v.fail("posko_pengungsian", "Isi lokasi posko karena ada warga yang mengungsi.");
  }
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  const lama = (await query("SELECT * FROM dampak_kejadian WHERE kejadian_id = $1", [k.id])).rows[0] ?? {};
  const berubah = ANGKA.filter(([key]) => Number(lama[key] ?? 0) !== d[key]).map(([key, label]) => `${label.toLowerCase()} ${Number(lama[key] ?? 0)} → ${d[key]}`);
  for (const [key, label] of [["fasilitas_umum", "fasilitas umum"], ["posko_pengungsian", "posko"], ["kebutuhan_mendesak", "kebutuhan mendesak"]]) {
    if ((lama[key] ?? null) !== d[key]) berubah.push(`${label} diperbarui`);
  }
  if (berubah.length === 0) return { message: "Tidak ada data dampak yang berubah.", type: "success" };

  try {
    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO dampak_kejadian (kejadian_id, meninggal, hilang, luka, mengungsi_jiwa, terdampak_kk, terdampak_jiwa,
                                      rumah_terendam, rumah_rusak_ringan, rumah_rusak_sedang, rumah_rusak_berat,
                                      fasilitas_umum, posko_pengungsian, kebutuhan_mendesak, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW())
         ON CONFLICT (kejadian_id) DO UPDATE SET
           meninggal = EXCLUDED.meninggal, hilang = EXCLUDED.hilang, luka = EXCLUDED.luka,
           mengungsi_jiwa = EXCLUDED.mengungsi_jiwa, terdampak_kk = EXCLUDED.terdampak_kk,
           terdampak_jiwa = EXCLUDED.terdampak_jiwa, rumah_terendam = EXCLUDED.rumah_terendam,
           rumah_rusak_ringan = EXCLUDED.rumah_rusak_ringan, rumah_rusak_sedang = EXCLUDED.rumah_rusak_sedang,
           rumah_rusak_berat = EXCLUDED.rumah_rusak_berat, fasilitas_umum = EXCLUDED.fasilitas_umum,
           posko_pengungsian = EXCLUDED.posko_pengungsian, kebutuhan_mendesak = EXCLUDED.kebutuhan_mendesak,
           updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [k.id, d.meninggal, d.hilang, d.luka, d.mengungsi_jiwa, d.terdampak_kk, d.terdampak_jiwa,
         d.rumah_terendam, d.rumah_rusak_ringan, d.rumah_rusak_sedang, d.rumah_rusak_berat,
         d.fasilitas_umum, d.posko_pengungsian, d.kebutuhan_mendesak, user.id]
      );
      const ket = `Data dampak diperbarui: ${berubah.join("; ")}.`;
      await client.query("INSERT INTO kejadian_riwayat (kejadian_id, jenis, keterangan, user_id) VALUES ($1, 'dampak', $2, $3)", [k.id, ket, user.id]);
      await client.query("UPDATE kejadian SET updated_by = $1, updated_at = NOW() WHERE id = $2", [user.id, k.id]);
      await logAktivitas(client, { userId: user.id, aksi: "dampak", entitas: "kejadian", entitasId: k.id, keterangan: `${kodeKejadian(k.id)}: ${ket}` });
    });
  } catch (err) {
    console.error("[simpanDampak]", err);
    return { message: "Gagal menyimpan data dampak.", type: "error" };
  }

  segarkan(k.id);
  return { ok: true, message: "Data dampak berhasil diperbarui.", type: "success" };
}
