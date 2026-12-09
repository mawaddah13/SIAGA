"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db";
import { authorizeAction, canManageKabupaten } from "@/lib/auth";
import { createValidator, parseId } from "@/lib/validation";
import { checkFotoList, saveFotoList, deleteFoto } from "@/lib/upload";
import { logAktivitas, kirimNotifikasiWilayah } from "@/lib/activity";
import { inSulsel } from "@/lib/geo";
import { STATUS_KEJADIAN, MAKS_FOTO_PER_UNGGAH } from "@/lib/constants";
import { kodeKejadian } from "@/lib/format";
import { simpanBarisFoto, tahapDariStatus } from "@/lib/dokumentasi";

const STATUS = ["aktif", "penanganan", "selesai"];
const RISIKO = ["rendah", "sedang", "tinggi", "ekstrem"];
const AKSES = ["normal", "terbatas", "terputus"];

// Membaca & memvalidasi seluruh isian formulir kejadian
function readForm(formData) {
  const v = createValidator(formData);
  const d = {
    kategori: v.oneOf("kategori", "Jenis bencana", ["banjir", "longsor"], { required: true }),
    judul: v.text("judul", "Nama kejadian", { required: true, min: 5, max: 200 }),
    kabupatenId: v.int("kabupaten_id", "Kabupaten/kota", { required: true, min: 1 }),
    kecamatanId: v.int("kecamatan_id", "Kecamatan", { required: true, min: 1 }),
    desa: v.text("desa_kelurahan", "Desa/kelurahan", { max: 100 }),
    alamat: v.text("alamat", "Alamat/keterangan lokasi", { max: 500 }),
    latitude: v.decimal("latitude", "Latitude", { required: true, min: -8, max: -1.5 }),
    longitude: v.decimal("longitude", "Longitude", { required: true, min: 117, max: 122.5 }),
    waktu: v.datetime("waktu_kejadian", "Waktu kejadian", { required: true }),
    deskripsi: v.text("deskripsi", "Deskripsi kondisi", { required: true, min: 10, max: 3000 }),
    risiko: v.oneOf("risiko", "Tingkat risiko", RISIKO, { required: true }),
    status: v.oneOf("status", "Status", STATUS, { required: true }),
    terdampak: v.text("wilayah_terdampak", "Wilayah terdampak", { max: 1000 }),
    catatan: v.text("catatan", "Catatan perubahan", { max: 500 }),
    keteranganFoto: v.text("keterangan_foto", "Keterangan foto", { max: 300 }),
    // detail khusus
    luas: v.decimal("luas_terdampak_ha", "Luas area terdampak", { min: 0, max: 1000000 }),
    akses: v.oneOf("akses_jalan", "Kondisi akses jalan", AKSES),
    tinggiAir: v.int("ketinggian_air_cm", "Ketinggian air", { min: 0, max: 2000 }),
    genangan: v.oneOf("kondisi_genangan", "Kondisi genangan", ["meningkat", "tetap", "surut"]),
    jumlahWilayah: v.int("jumlah_wilayah_terdampak", "Jumlah wilayah terdampak", { min: 0, max: 10000 }),
    dampakMasyarakat: v.text("dampak_masyarakat", "Dampak terhadap masyarakat", { max: 1000 }),
    kondisiLongsor: v.oneOf("kondisi_longsoran", "Kondisi longsoran", ["stabil", "berpotensi_susulan", "bergerak"]),
    material: v.text("material", "Material longsoran", { max: 100 }),
    dampakSekitar: v.text("dampak_sekitar", "Dampak terhadap wilayah sekitar", { max: 1000 }),
  };

  if (d.waktu && d.waktu.getTime() > Date.now() + 5 * 60 * 1000) {
    v.fail("waktu_kejadian", "Waktu kejadian tidak boleh di masa depan.");
  }
  if (d.latitude !== null && d.longitude !== null && !inSulsel(d.latitude, d.longitude)) {
    v.fail("latitude", "Koordinat berada di luar wilayah Sulawesi Selatan.");
  }

  // Foto dokumentasi awal (opsional, boleh lebih dari satu)
  const { error: fotoError, files } = checkFotoList(formData.getAll("foto"), { max: 5 });
  if (fotoError) v.fail("foto", fotoError);

  return { v, d, files };
}

// Mengubah kode (banjir, tinggi) menjadi id tabel referensi + memastikan kecamatan cocok
async function resolveRefs(d) {
  const { rows } = await query(
    `SELECT (SELECT id FROM kategori_bencana WHERE kode = $1) AS kategori_id,
            (SELECT id FROM tingkat_risiko WHERE kode = $2) AS risiko_id,
            (SELECT id FROM kecamatan WHERE id = $3 AND kabupaten_id = $4) AS kecamatan_ok`,
    [d.kategori, d.risiko, d.kecamatanId, d.kabupatenId]
  );
  return rows[0];
}

async function saveDetail(client, kejadianId, d) {
  // Hapus detail lama lalu simpan sesuai jenis (memudahkan bila jenis bencana diubah)
  await client.query("DELETE FROM detail_banjir WHERE kejadian_id = $1", [kejadianId]);
  await client.query("DELETE FROM detail_longsor WHERE kejadian_id = $1", [kejadianId]);
  if (d.kategori === "banjir") {
    await client.query(
      `INSERT INTO detail_banjir (kejadian_id, ketinggian_air_cm, kondisi_genangan, luas_terdampak_ha,
                                  jumlah_wilayah_terdampak, akses_jalan, dampak_masyarakat)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [kejadianId, d.tinggiAir, d.genangan, d.luas, d.jumlahWilayah, d.akses, d.dampakMasyarakat]
    );
  } else {
    await client.query(
      `INSERT INTO detail_longsor (kejadian_id, kondisi_longsoran, luas_terdampak_ha, akses_jalan, material, dampak_sekitar)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [kejadianId, d.kondisiLongsor, d.luas, d.akses, d.material, d.dampakSekitar]
    );
  }
}

function refresh() {
  revalidatePath("/", "layout");
}

// tambah kejadian
export async function createKejadian(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const { v, d, files } = readForm(formData);
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };
  if (!canManageKabupaten(user, d.kabupatenId)) {
    return { errors: { kabupaten_id: "Anda hanya dapat mencatat kejadian di wilayah tugas Anda." } };
  }

  const refs = await resolveRefs(d);
  if (!refs.kecamatan_ok) return { errors: { kecamatan_id: "Kecamatan tidak sesuai dengan kabupaten/kota yang dipilih." } };

  let fotoPaths = [];
  try {
    fotoPaths = await saveFotoList(files, "dokumentasi");
  } catch {
    return { errors: { foto: "Salah satu file rusak atau bukan gambar yang valid." } };
  }

  let newId;
  try {
    newId = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO kejadian (kategori_id, judul, kabupaten_id, kecamatan_id, desa_kelurahan, alamat,
                               latitude, longitude, waktu_kejadian, deskripsi, tingkat_risiko_id, status,
                               wilayah_terdampak, created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14)
         RETURNING id`,
        [refs.kategori_id, d.judul, d.kabupatenId, d.kecamatanId, d.desa, d.alamat, d.latitude, d.longitude,
         d.waktu, d.deskripsi, refs.risiko_id, d.status, d.terdampak, user.id]
      );
      const id = rows[0].id;
      await saveDetail(client, id, d);
      // Baris dampak kosong agar petugas tinggal melengkapinya
      await client.query("INSERT INTO dampak_kejadian (kejadian_id, updated_by) VALUES ($1, $2)", [id, user.id]);
      const r = await client.query(
        `INSERT INTO kejadian_riwayat (kejadian_id, jenis, status_baru, risiko_baru_id, keterangan, user_id)
         VALUES ($1, 'dibuat', $2, $3, $4, $5) RETURNING id`,
        [id, d.status, refs.risiko_id, d.catatan || "Kejadian pertama kali dilaporkan.", user.id]
      );
      // Foto awal menempel di catatan "dilaporkan"
      await simpanBarisFoto(client, { kejadianId: id, riwayatId: r.rows[0].id, tahap: "kaji_cepat", paths: fotoPaths,
        keterangan: d.keteranganFoto, userId: user.id });
      await logAktivitas(client, { userId: user.id, aksi: "tambah", entitas: "kejadian", entitasId: id, keterangan: `Menambahkan kejadian: ${d.judul}` });
      await kirimNotifikasiWilayah(client, {
        kabupatenIds: [d.kabupatenId],
        kategoriKode: d.kategori,
        tipe: "kejadian_baru",
        judul: `Kejadian baru: ${d.kategori === "banjir" ? "Banjir" : "Tanah longsor"}`,
        pesan: d.judul,
        link: `/kejadian/${id}`,
        kejadianId: id,
        actorId: user.id,
      });
      return id;
    });
  } catch (error) {
    await Promise.all(fotoPaths.map((p) => deleteFoto(p)));
    console.error("[createKejadian]", error);
    return { message: "Gagal menyimpan kejadian. Coba lagi beberapa saat.", type: "error" };
  }

  refresh();
  redirect(`/dashboard/kejadian/${newId}?pesan=dibuat`);
}

// ubah kejadian (formulir lengkap)
export async function updateKejadian(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const id = parseId(formData.get("id"));
  const { rows: oldRows } = await query(
    `SELECT k.*, kt.kode AS kategori_kode, tr.kode AS risiko_kode, tr.nama AS risiko_nama
     FROM kejadian k
     JOIN kategori_bencana kt ON kt.id = k.kategori_id
     JOIN tingkat_risiko tr ON tr.id = k.tingkat_risiko_id
     WHERE k.id = $1 AND k.diarsipkan_at IS NULL`,
    [id]
  );
  const old = oldRows[0];
  if (!old) return { message: "Kejadian tidak ditemukan atau sudah diarsipkan.", type: "error" };
  if (!canManageKabupaten(user, old.kabupaten_id)) return { message: "Kejadian ini berada di luar wilayah tugas Anda.", type: "error" };

  const { v, d } = readForm(formData);
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };
  if (!canManageKabupaten(user, d.kabupatenId)) {
    return { errors: { kabupaten_id: "Anda tidak dapat memindahkan kejadian ke luar wilayah tugas Anda." } };
  }
  const refs = await resolveRefs(d);
  if (!refs.kecamatan_ok) return { errors: { kecamatan_id: "Kecamatan tidak sesuai dengan kabupaten/kota yang dipilih." } };

  // Susun catatan riwayat untuk setiap perubahan penting
  const riwayat = [];
  if (old.status !== d.status) {
    riwayat.push({ jenis: "status", status_lama: old.status, status_baru: d.status,
      keterangan: `Status: ${STATUS_KEJADIAN[old.status].label} → ${STATUS_KEJADIAN[d.status].label}.` });
  }
  if (old.risiko_kode !== d.risiko) {
    riwayat.push({ jenis: "risiko", risiko_lama_id: old.tingkat_risiko_id, risiko_baru_id: refs.risiko_id,
      keterangan: `Tingkat risiko: ${old.risiko_nama} → ${d.risiko[0].toUpperCase() + d.risiko.slice(1)}.` });
  }
  if ((old.wilayah_terdampak ?? "") !== (d.terdampak ?? "")) {
    riwayat.push({ jenis: "wilayah", keterangan: `Wilayah terdampak diperbarui: ${d.terdampak || "(dikosongkan)"}` });
  }
  if (old.deskripsi !== d.deskripsi) {
    riwayat.push({ jenis: "kondisi", keterangan: `Deskripsi kondisi diperbarui.` });
  }
  const dataBerubah = [];
  if (old.judul !== d.judul) dataBerubah.push("nama kejadian");
  if (old.kategori_kode !== d.kategori) dataBerubah.push("jenis bencana");
  if (old.kecamatan_id !== d.kecamatanId || old.kabupaten_id !== d.kabupatenId) dataBerubah.push("wilayah administratif");
  if (Number(old.latitude) !== d.latitude || Number(old.longitude) !== d.longitude) dataBerubah.push("koordinat");
  const menit = (t) => Math.floor(new Date(t).getTime() / 60000);
  if (menit(old.waktu_kejadian) !== menit(d.waktu)) dataBerubah.push("waktu kejadian");
  if ((old.alamat ?? "") !== (d.alamat ?? "") || (old.desa_kelurahan ?? "") !== (d.desa ?? "")) dataBerubah.push("alamat");
  if (dataBerubah.length > 0 || riwayat.length === 0) {
    riwayat.push({ jenis: "data", keterangan: dataBerubah.length ? `Data diperbarui: ${dataBerubah.join(", ")}.` : "Data detail kejadian diperbarui." });
  }
  if (d.catatan) riwayat[riwayat.length - 1].keterangan += ` Catatan: ${d.catatan}`;

  try {
    await withTransaction(async (client) => {
      await client.query(
        `UPDATE kejadian SET kategori_id = $1, judul = $2, kabupaten_id = $3, kecamatan_id = $4,
                desa_kelurahan = $5, alamat = $6, latitude = $7, longitude = $8, waktu_kejadian = $9,
                deskripsi = $10, tingkat_risiko_id = $11, status = $12, wilayah_terdampak = $13,
                updated_by = $14, updated_at = NOW()
         WHERE id = $15`,
        [refs.kategori_id, d.judul, d.kabupatenId, d.kecamatanId, d.desa, d.alamat, d.latitude, d.longitude,
         d.waktu, d.deskripsi, refs.risiko_id, d.status, d.terdampak, user.id, id]
      );
      await saveDetail(client, id, d);
      for (const r of riwayat) {
        await client.query(
          `INSERT INTO kejadian_riwayat (kejadian_id, jenis, status_lama, status_baru, risiko_lama_id, risiko_baru_id, keterangan, user_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [id, r.jenis, r.status_lama ?? null, r.status_baru ?? null, r.risiko_lama_id ?? null, r.risiko_baru_id ?? null, r.keterangan, user.id]
        );
      }
      await logAktivitas(client, { userId: user.id, aksi: "ubah", entitas: "kejadian", entitasId: id,
        keterangan: `Mengubah ${kodeKejadian(id)}: ${riwayat.map((r) => r.keterangan).join(" ")}` });

      const penting = riwayat.filter((r) => r.jenis === "status" || r.jenis === "risiko");
      if (penting.length > 0) {
        await kirimNotifikasiWilayah(client, {
          kabupatenIds: [d.kabupatenId],
          kategoriKode: d.kategori,
          tipe: penting.some((r) => r.jenis === "status") ? "kejadian_update" : "risiko",
          judul: "Perkembangan kejadian",
          pesan: `${d.judul} — ${penting.map((r) => r.keterangan).join(" ")}`,
          link: `/kejadian/${id}`,
          kejadianId: id,
          actorId: user.id,
        });
      }
    });
  } catch (error) {
    console.error("[updateKejadian]", error);
    return { message: "Gagal menyimpan perubahan. Coba lagi beberapa saat.", type: "error" };
  }

  refresh();
  redirect(`/dashboard/kejadian/${id}?pesan=diperbarui`);
}

// pembaruan perkembangan (status, risiko, wilayah terdampak, catatan kondisi)
export async function updatePerkembangan(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const v = createValidator(formData);
  const id = parseId(formData.get("id"));
  const status = v.oneOf("status", "Status", STATUS, { required: true });
  const risiko = v.oneOf("risiko", "Tingkat risiko", RISIKO, { required: true });
  const terdampak = v.text("wilayah_terdampak", "Wilayah terdampak", { max: 1000 });
  const catatan = v.text("catatan", "Kondisi terbaru", { required: true, min: 5, max: 1000 });
  const { error: fotoError, files } = checkFotoList(formData.getAll("foto"), { max: MAKS_FOTO_PER_UNGGAH });
  if (fotoError) v.fail("foto", fotoError);
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  const { rows } = await query(
    `SELECT k.id, k.judul, k.status, k.kabupaten_id, k.tingkat_risiko_id, k.wilayah_terdampak,
            tr.kode AS risiko_kode, tr.nama AS risiko_nama, kt.kode AS kategori_kode,
            (SELECT id FROM tingkat_risiko WHERE kode = $2) AS risiko_baru_id,
            (SELECT nama FROM tingkat_risiko WHERE kode = $2) AS risiko_baru_nama
     FROM kejadian k
     JOIN tingkat_risiko tr ON tr.id = k.tingkat_risiko_id
     JOIN kategori_bencana kt ON kt.id = k.kategori_id
     WHERE k.id = $1 AND k.diarsipkan_at IS NULL`,
    [id, risiko]
  );
  const old = rows[0];
  if (!old) return { message: "Kejadian tidak ditemukan.", type: "error" };
  if (!canManageKabupaten(user, old.kabupaten_id)) return { message: "Kejadian ini berada di luar wilayah tugas Anda.", type: "error" };

  const riwayat = [];
  if (old.status !== status) {
    riwayat.push({ jenis: "status", status_lama: old.status, status_baru: status,
      keterangan: `Status: ${STATUS_KEJADIAN[old.status].label} → ${STATUS_KEJADIAN[status].label}.` });
  }
  if (old.risiko_kode !== risiko) {
    riwayat.push({ jenis: "risiko", risiko_lama_id: old.tingkat_risiko_id, risiko_baru_id: old.risiko_baru_id,
      keterangan: `Tingkat risiko: ${old.risiko_nama} → ${old.risiko_baru_nama}.` });
  }
  if ((old.wilayah_terdampak ?? "") !== (terdampak ?? "")) {
    riwayat.push({ jenis: "wilayah", keterangan: `Wilayah terdampak: ${terdampak || "(dikosongkan)"}` });
  }
  riwayat.push({ jenis: "kondisi", keterangan: catatan });

  let paths = [];
  try {
    paths = await saveFotoList(files, "dokumentasi");
  } catch {
    return { errors: { foto: "Salah satu file rusak atau bukan gambar yang valid." }, type: "error" };
  }

  try {
    await withTransaction(async (client) => {
      await client.query(
        `UPDATE kejadian SET status = $1, tingkat_risiko_id = $2, wilayah_terdampak = $3,
                updated_by = $4, updated_at = NOW()
         WHERE id = $5`,
        [status, old.risiko_baru_id, terdampak, user.id, id]
      );
      let kondisiId = null;
      for (const r of riwayat) {
        const res = await client.query(
          `INSERT INTO kejadian_riwayat (kejadian_id, jenis, status_lama, status_baru, risiko_lama_id, risiko_baru_id, keterangan, user_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
          [id, r.jenis, r.status_lama ?? null, r.status_baru ?? null, r.risiko_lama_id ?? null, r.risiko_baru_id ?? null, r.keterangan, user.id]
        );
        if (r.jenis === "kondisi") kondisiId = res.rows[0].id;
      }
      // Foto perkembangan menempel di catatan kondisi ini
      await simpanBarisFoto(client, { kejadianId: id, riwayatId: kondisiId, tahap: tahapDariStatus(status), paths, userId: user.id });
      await logAktivitas(client, { userId: user.id, aksi: "perkembangan", entitas: "kejadian", entitasId: id,
        keterangan: `Memperbarui perkembangan ${kodeKejadian(id)}: ${riwayat.map((r) => r.keterangan).join(" ")}` });
      await kirimNotifikasiWilayah(client, {
        kabupatenIds: [old.kabupaten_id],
        kategoriKode: old.kategori_kode,
        tipe: riwayat.some((r) => r.jenis === "risiko") && !riwayat.some((r) => r.jenis === "status") ? "risiko" : "kejadian_update",
        judul: "Perkembangan kejadian",
        pesan: `${old.judul} — ${riwayat.map((r) => r.keterangan).join(" ")}`,
        link: `/kejadian/${id}`,
        kejadianId: id,
        actorId: user.id,
      });
    });
  } catch (error) {
    await Promise.all(paths.map((p) => deleteFoto(p)));
    console.error("[updatePerkembangan]", error);
    return { message: "Gagal menyimpan perkembangan.", type: "error" };
  }

  refresh();
  const pesan = paths.length ? `Perkembangan dicatat bersama ${paths.length} foto.` : "Perkembangan kejadian berhasil dicatat.";
  return { ok: true, message: pesan, type: "success", resetKey: Date.now() };
}

// arsip & pulihkan (khusus admin). Data tidak dihapus permanen agar riwayat tetap ada.
export async function arsipKejadian(formData) {
  const auth = await authorizeAction(["admin"]);
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  if (!id) return;

  await withTransaction(async (client) => {
    const { rowCount } = await client.query(
      "UPDATE kejadian SET diarsipkan_at = NOW(), diarsipkan_by = $1, updated_at = NOW() WHERE id = $2 AND diarsipkan_at IS NULL",
      [auth.user.id, id]
    );
    if (rowCount === 0) return;
    await client.query(
      "INSERT INTO kejadian_riwayat (kejadian_id, jenis, keterangan, user_id) VALUES ($1, 'arsip', $2, $3)",
      [id, "Kejadian diarsipkan oleh admin dan tidak lagi ditampilkan untuk publik.", auth.user.id]
    );
    await logAktivitas(client, { userId: auth.user.id, aksi: "arsip", entitas: "kejadian", entitasId: id, keterangan: `Mengarsipkan ${kodeKejadian(id)}` });
  });
  refresh();
  redirect("/dashboard/kejadian?pesan=diarsipkan");
}

export async function pulihkanKejadian(formData) {
  const auth = await authorizeAction(["admin"]);
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  if (!id) return;

  await withTransaction(async (client) => {
    const { rowCount } = await client.query(
      "UPDATE kejadian SET diarsipkan_at = NULL, diarsipkan_by = NULL, updated_at = NOW() WHERE id = $1 AND diarsipkan_at IS NOT NULL",
      [id]
    );
    if (rowCount === 0) return;
    await client.query(
      "INSERT INTO kejadian_riwayat (kejadian_id, jenis, keterangan, user_id) VALUES ($1, 'pulih', $2, $3)",
      [id, "Kejadian dipulihkan dari arsip.", auth.user.id]
    );
    await logAktivitas(client, { userId: auth.user.id, aksi: "pulihkan", entitas: "kejadian", entitasId: id, keterangan: `Memulihkan ${kodeKejadian(id)}` });
  });
  refresh();
  redirect(`/dashboard/kejadian/${id}?pesan=dipulihkan`);
}
