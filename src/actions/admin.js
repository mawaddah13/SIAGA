"use server";
// Server Action khusus admin: pengguna, wilayah, data referensi, informasi publik.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db";
import { authorizeAction, hashPassword } from "@/lib/auth";
import { createValidator, validatePassword, parseId } from "@/lib/validation";
import { logAktivitas } from "@/lib/activity";
import { ROLE_LABEL } from "@/lib/constants";

async function adminOnly() {
  return authorizeAction(["admin"]);
}

// pengguna
export async function simpanPengguna(prevState, formData) {
  const auth = await adminOnly();
  if (auth.error) return { message: auth.error, type: "error" };

  const id = parseId(formData.get("id")); // kosong = tambah baru
  const v = createValidator(formData);
  const nama = v.nama("nama");
  const email = v.emailAkun("email");
  const role = v.oneOf("role", "Peran", ["admin", "petugas", "masyarakat"], { required: true });
  const kabupatenId = v.int("kabupaten_id", "Wilayah tugas", { min: 1 });
  const noHp = v.noHp("no_hp", { wajib: role === "petugas" });
  // Saat mengubah akun, password boleh dikosongkan (tidak diganti)
  const isiPassword = !id || Boolean(v.rawValue("password"));
  const password = isiPassword ? validatePassword(v, "password", "konfirmasi", { konteks: { email, nama } }) : null;
  if (role === "petugas" && !kabupatenId) v.fail("kabupaten_id", "Petugas wajib memiliki wilayah tugas.");
  if (id === auth.user.id && role !== "admin") v.fail("role", "Anda tidak dapat menurunkan peran akun Anda sendiri.");
  if (role === "petugas" && kabupatenId) {
    const ada = await query("SELECT 1 FROM kabupaten WHERE id = $1", [kabupatenId]);
    if (ada.rowCount === 0) v.fail("kabupaten_id", "Wilayah tugas tidak ditemukan.");
  }
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  const dup = await query("SELECT 1 FROM users WHERE email = $1 AND id <> COALESCE($2, 0)", [email, id]);
  if (dup.rowCount > 0) return { errors: { email: "Email sudah dipakai akun lain." } };

  const kab = role === "petugas" ? kabupatenId : null;
  try {
    await withTransaction(async (client) => {
      if (id) {
        await client.query(
          `UPDATE users SET nama = $1, email = $2, role = $3, kabupaten_id = $4, no_hp = $5, updated_at = NOW()
           WHERE id = $6`,
          [nama, email, role, kab, noHp, id]
        );
        if (password) {
          await client.query("UPDATE users SET password_hash = $1, gagal_login = 0, terkunci_sampai = NULL WHERE id = $2", [await hashPassword(password), id]);
          await client.query("DELETE FROM sessions WHERE user_id = $1", [id]); // paksa login ulang
        }
        await logAktivitas(client, { userId: auth.user.id, aksi: "ubah", entitas: "pengguna", entitasId: id,
          keterangan: `Mengubah akun ${email} (${ROLE_LABEL[role]})${password ? " dan mengatur ulang password" : ""}` });
      } else {
        const { rows } = await client.query(
          `INSERT INTO users (nama, email, password_hash, role, kabupaten_id, no_hp)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
          [nama, email, await hashPassword(password), role, kab, noHp]
        );
        if (role === "masyarakat") {
          await client.query("INSERT INTO preferensi_notifikasi (user_id) VALUES ($1)", [rows[0].id]);
        }
        await logAktivitas(client, { userId: auth.user.id, aksi: "tambah", entitas: "pengguna", entitasId: rows[0].id,
          keterangan: `Menambahkan akun ${email} (${ROLE_LABEL[role]})` });
      }
    });
  } catch (error) {
    console.error("[simpanPengguna]", error);
    return { message: "Gagal menyimpan akun.", type: "error" };
  }

  revalidatePath("/dashboard/pengguna");
  redirect(`/dashboard/pengguna?pesan=${id ? "diperbarui" : "dibuat"}`);
}

export async function toggleAktifPengguna(formData) {
  const auth = await adminOnly();
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  if (!id || id === auth.user.id) redirect("/dashboard/pengguna");

  await withTransaction(async (client) => {
    const { rows } = await client.query(
      "UPDATE users SET is_active = NOT is_active, updated_at = NOW() WHERE id = $1 RETURNING email, is_active",
      [id]
    );
    if (!rows[0]) return;
    // Akun yang dinonaktifkan langsung kehilangan semua sesi aktifnya
    if (!rows[0].is_active) await client.query("DELETE FROM sessions WHERE user_id = $1", [id]);
    await logAktivitas(client, { userId: auth.user.id, aksi: rows[0].is_active ? "aktifkan" : "nonaktifkan", entitas: "pengguna", entitasId: id,
      keterangan: `${rows[0].is_active ? "Mengaktifkan" : "Menonaktifkan"} akun ${rows[0].email}` });
  });
  revalidatePath("/dashboard/pengguna");
  redirect("/dashboard/pengguna?pesan=diperbarui");
}

// wilayah (24 kabupaten/kota tetap; admin mengelola koordinat & kecamatan)
export async function updateKabupaten(prevState, formData) {
  const auth = await adminOnly();
  if (auth.error) return { message: auth.error, type: "error" };
  const v = createValidator(formData);
  const id = parseId(formData.get("id"));
  const ibuKota = v.text("ibu_kota", "Ibu kota", { max: 100 });
  const lat = v.decimal("latitude", "Latitude", { required: true, min: -8, max: -1.5 });
  const lng = v.decimal("longitude", "Longitude", { required: true, min: 117, max: 122.5 });
  if (!v.ok()) return { errors: v.errors };

  await query("UPDATE kabupaten SET ibu_kota = $1, latitude = $2, longitude = $3 WHERE id = $4", [ibuKota, lat, lng, id]);
  await logAktivitas({ query }, { userId: auth.user.id, aksi: "ubah", entitas: "wilayah", entitasId: id, keterangan: "Memperbarui data kabupaten/kota" });
  revalidatePath("/", "layout");
  return { ok: true, message: "Data kabupaten/kota diperbarui.", type: "success" };
}

export async function simpanKecamatan(prevState, formData) {
  const auth = await adminOnly();
  if (auth.error) return { message: auth.error, type: "error" };
  const v = createValidator(formData);
  const id = parseId(formData.get("id"));
  const kabupatenId = v.int("kabupaten_id", "Kabupaten", { required: true, min: 1 });
  const nama = v.text("nama", "Nama kecamatan", { required: true, min: 2, max: 100 });
  if (!v.ok()) return { errors: v.errors };

  try {
    if (id) {
      await query("UPDATE kecamatan SET nama = $1 WHERE id = $2 AND kabupaten_id = $3", [nama, id, kabupatenId]);
    } else {
      await query("INSERT INTO kecamatan (kabupaten_id, nama) VALUES ($1, $2)", [kabupatenId, nama]);
    }
  } catch (error) {
    if (error.code === "23505") return { errors: { nama: "Kecamatan dengan nama ini sudah ada di kabupaten tersebut." } };
    throw error;
  }
  await logAktivitas({ query }, { userId: auth.user.id, aksi: id ? "ubah" : "tambah", entitas: "wilayah", entitasId: kabupatenId, keterangan: `${id ? "Mengubah" : "Menambahkan"} kecamatan ${nama}` });
  revalidatePath("/", "layout");
  return { ok: true, message: id ? "Nama kecamatan diperbarui." : "Kecamatan ditambahkan.", type: "success", resetKey: Date.now() };
}

export async function hapusKecamatan(formData) {
  const auth = await adminOnly();
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  const kab = parseId(formData.get("kabupaten_id"));
  try {
    const { rows } = await query("DELETE FROM kecamatan WHERE id = $1 RETURNING nama", [id]);
    if (rows[0]) {
      await logAktivitas({ query }, { userId: auth.user.id, aksi: "hapus", entitas: "wilayah", entitasId: kab, keterangan: `Menghapus kecamatan ${rows[0].nama}` });
    }
  } catch (error) {
    // 23503 = masih dipakai oleh data kejadian (foreign key)
    if (error.code === "23503") redirect(`/dashboard/wilayah?kab=${kab}&gagal=dipakai`);
    throw error;
  }
  revalidatePath("/", "layout");
  redirect(`/dashboard/wilayah?kab=${kab}&pesan=dihapus`);
}

// data referensi (kategori bencana, tingkat risiko, tingkat peringatan)
// Kode tidak bisa diubah agar konsisten; yang dikelola nama & keterangan.
const REF_TABLES = {
  kategori_bencana: { kolom: "deskripsi", label: "kategori bencana" },
  tingkat_risiko: { kolom: "keterangan", label: "tingkat risiko" },
  tingkat_peringatan: { kolom: "keterangan", label: "tingkat peringatan" },
};

export async function simpanReferensi(prevState, formData) {
  const auth = await adminOnly();
  if (auth.error) return { message: auth.error, type: "error" };
  const tabel = formData.get("tabel");
  const ref = REF_TABLES[tabel];
  if (!ref) return { message: "Data tidak valid.", type: "error" };

  const v = createValidator(formData);
  const id = parseId(formData.get("id"));
  const nama = v.text("nama", "Nama", { required: true, min: 3, max: 50 });
  const ket = v.text("keterangan", "Keterangan", { required: true, min: 5, max: 500 });
  if (!v.ok()) return { errors: v.errors };

  // Nama tabel & kolom berasal dari daftar REF_TABLES (whitelist), bukan dari input pengguna
  await query(`UPDATE ${tabel} SET nama = $1, ${ref.kolom} = $2 WHERE id = $3`, [nama, ket, id]);
  await logAktivitas({ query }, { userId: auth.user.id, aksi: "ubah", entitas: "referensi", entitasId: id, keterangan: `Mengubah ${ref.label}: ${nama}` });
  revalidatePath("/", "layout");
  return { ok: true, message: "Perubahan disimpan.", type: "success" };
}

// informasi publik (pengumuman & edukasi di halaman utama)
export async function simpanInformasi(prevState, formData) {
  const auth = await adminOnly();
  if (auth.error) return { message: auth.error, type: "error" };
  const v = createValidator(formData);
  const id = parseId(formData.get("id"));
  const judul = v.text("judul", "Judul", { required: true, min: 5, max: 200 });
  const isi = v.text("isi", "Isi", { required: true, min: 10, max: 3000 });
  const tipe = v.oneOf("tipe", "Jenis informasi", ["pengumuman", "edukasi"], { required: true });
  const terbit = v.bool("is_published");
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  if (id) {
    await query(
      "UPDATE informasi_publik SET judul = $1, isi = $2, tipe = $3, is_published = $4, updated_at = NOW() WHERE id = $5",
      [judul, isi, tipe, terbit, id]
    );
  } else {
    await query(
      "INSERT INTO informasi_publik (judul, isi, tipe, is_published, created_by) VALUES ($1, $2, $3, $4, $5)",
      [judul, isi, tipe, terbit, auth.user.id]
    );
  }
  await logAktivitas({ query }, { userId: auth.user.id, aksi: id ? "ubah" : "tambah", entitas: "informasi", entitasId: id, keterangan: `${id ? "Mengubah" : "Menambahkan"} informasi publik: ${judul}` });
  revalidatePath("/", "layout");
  redirect(`/dashboard/informasi?pesan=${id ? "diperbarui" : "dibuat"}`);
}

export async function hapusInformasi(formData) {
  const auth = await adminOnly();
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  const { rows } = await query("DELETE FROM informasi_publik WHERE id = $1 RETURNING judul", [id]);
  if (rows[0]) {
    await logAktivitas({ query }, { userId: auth.user.id, aksi: "hapus", entitas: "informasi", entitasId: id, keterangan: `Menghapus informasi publik: ${rows[0].judul}` });
  }
  revalidatePath("/", "layout");
  redirect("/dashboard/informasi?pesan=dihapus");
}
