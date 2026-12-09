"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db";
import { authorizeAction } from "@/lib/auth";
import { createValidator, parseId } from "@/lib/validation";
import { logAktivitas, kirimNotifikasiWilayah } from "@/lib/activity";
import { kodePeringatan } from "@/lib/format";

function readForm(formData, user) {
  const v = createValidator(formData);
  const d = {
    judul: v.text("judul", "Judul peringatan", { required: true, min: 5, max: 200 }),
    kategori: v.oneOf("kategori", "Jenis bencana", ["banjir", "longsor"], { required: true }),
    tingkat: v.oneOf("tingkat", "Tingkat peringatan", ["waspada", "siaga", "awas"], { required: true }),
    deskripsi: v.text("deskripsi", "Deskripsi kondisi", { required: true, min: 10, max: 3000 }),
    arahan: v.text("arahan", "Arahan kewaspadaan", { required: true, min: 10, max: 3000 }),
    terbit: v.datetime("waktu_terbit", "Waktu penerbitan", { required: true }),
    berlaku: v.datetime("berlaku_sampai", "Berlaku sampai"),
    wilayah: v.ids("wilayah"),
  };
  if (d.wilayah.length === 0) v.fail("wilayah", "Pilih minimal satu kabupaten/kota.");
  if (d.wilayah.length > 24) v.fail("wilayah", "Wilayah tidak valid.");
  if (d.terbit && d.berlaku && d.berlaku <= d.terbit) v.fail("berlaku_sampai", "Masa berlaku harus setelah waktu penerbitan.");
  // Petugas hanya boleh menerbitkan peringatan untuk wilayah tugasnya
  if (user.role === "petugas" && d.wilayah.some((id) => id !== Number(user.kabupaten_id))) {
    v.fail("wilayah", "Petugas hanya dapat menerbitkan peringatan untuk wilayah tugasnya.");
  }
  return { v, d };
}

async function refIds(d) {
  const { rows } = await query(
    `SELECT (SELECT id FROM kategori_bencana WHERE kode = $1) AS kategori_id,
            (SELECT id FROM tingkat_peringatan WHERE kode = $2) AS tingkat_id,
            (SELECT nama FROM tingkat_peringatan WHERE kode = $2) AS tingkat_nama,
            (SELECT COUNT(*)::int FROM kabupaten WHERE id = ANY($3::int[])) AS jumlah_wilayah`,
    [d.kategori, d.tingkat, d.wilayah]
  );
  return rows[0];
}

// Petugas boleh mengelola peringatan jika semua wilayahnya adalah wilayah tugasnya
async function canManagePeringatan(user, peringatanId) {
  if (user.role === "admin") return true;
  const { rows } = await query(
    `SELECT BOOL_AND(kabupaten_id = $2) AS boleh FROM peringatan_wilayah WHERE peringatan_id = $1`,
    [peringatanId, user.kabupaten_id]
  );
  return rows[0]?.boleh === true;
}

function statusAwal(berlaku) {
  return berlaku && berlaku <= new Date() ? "berakhir" : "aktif";
}

export async function createPeringatan(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const { v, d } = readForm(formData, user);
  if (d.berlaku && d.berlaku <= new Date()) v.fail("berlaku_sampai", "Masa berlaku sudah lewat. Pilih waktu di masa depan.");
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };
  const refs = await refIds(d);
  if (refs.jumlah_wilayah !== d.wilayah.length) return { errors: { wilayah: "Ada wilayah yang tidak valid." } };

  let id;
  try {
    id = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO peringatan (judul, kategori_id, tingkat_peringatan_id, deskripsi, arahan,
                                 waktu_terbit, berlaku_sampai, status, created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9) RETURNING id`,
        [d.judul, refs.kategori_id, refs.tingkat_id, d.deskripsi, d.arahan, d.terbit, d.berlaku, statusAwal(d.berlaku), user.id]
      );
      const newId = rows[0].id;
      await client.query(
        "INSERT INTO peringatan_wilayah (peringatan_id, kabupaten_id) SELECT $1, UNNEST($2::int[])",
        [newId, d.wilayah]
      );
      await logAktivitas(client, { userId: user.id, aksi: "tambah", entitas: "peringatan", entitasId: newId, keterangan: `Menerbitkan peringatan ${refs.tingkat_nama}: ${d.judul}` });
      await kirimNotifikasiWilayah(client, {
        kabupatenIds: d.wilayah,
        kategoriKode: d.kategori,
        tipe: "peringatan_baru",
        judul: `Peringatan dini: ${refs.tingkat_nama}`,
        pesan: d.judul,
        link: `/peringatan/${newId}`,
        peringatanId: newId,
        actorId: user.id,
      });
      return newId;
    });
  } catch (error) {
    console.error("[createPeringatan]", error);
    return { message: "Gagal menerbitkan peringatan.", type: "error" };
  }

  revalidatePath("/", "layout");
  redirect(`/dashboard/peringatan?pesan=dibuat&sorot=${id}`);
}

export async function updatePeringatan(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const id = parseId(formData.get("id"));
  const { rows } = await query("SELECT id, status FROM peringatan WHERE id = $1", [id]);
  if (!rows[0]) return { message: "Peringatan tidak ditemukan.", type: "error" };
  if (!(await canManagePeringatan(user, id))) return { message: "Peringatan ini di luar kewenangan Anda.", type: "error" };

  const { v, d } = readForm(formData, user);
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };
  const refs = await refIds(d);
  if (refs.jumlah_wilayah !== d.wilayah.length) return { errors: { wilayah: "Ada wilayah yang tidak valid." } };

  // Peringatan yang dibatalkan tetap dibatalkan; selain itu status mengikuti masa berlaku
  const status = rows[0].status === "dibatalkan" ? "dibatalkan" : statusAwal(d.berlaku);

  try {
    await withTransaction(async (client) => {
      await client.query(
        `UPDATE peringatan SET judul = $1, kategori_id = $2, tingkat_peringatan_id = $3, deskripsi = $4,
                arahan = $5, waktu_terbit = $6, berlaku_sampai = $7, status = $8, updated_by = $9, updated_at = NOW()
         WHERE id = $10`,
        [d.judul, refs.kategori_id, refs.tingkat_id, d.deskripsi, d.arahan, d.terbit, d.berlaku, status, user.id, id]
      );
      await client.query("DELETE FROM peringatan_wilayah WHERE peringatan_id = $1", [id]);
      await client.query("INSERT INTO peringatan_wilayah (peringatan_id, kabupaten_id) SELECT $1, UNNEST($2::int[])", [id, d.wilayah]);
      await logAktivitas(client, { userId: user.id, aksi: "ubah", entitas: "peringatan", entitasId: id, keterangan: `Memperbarui ${kodePeringatan(id)}: ${d.judul}` });
      if (status === "aktif") {
        await kirimNotifikasiWilayah(client, {
          kabupatenIds: d.wilayah, kategoriKode: d.kategori, tipe: "peringatan_update",
          judul: `Peringatan diperbarui: ${refs.tingkat_nama}`, pesan: d.judul,
          link: `/peringatan/${id}`, peringatanId: id, actorId: user.id,
        });
      }
    });
  } catch (error) {
    console.error("[updatePeringatan]", error);
    return { message: "Gagal menyimpan perubahan.", type: "error" };
  }

  revalidatePath("/", "layout");
  redirect(`/dashboard/peringatan?pesan=diperbarui&sorot=${id}`);
}

// Mengakhiri atau membatalkan peringatan yang masih aktif
export async function ubahStatusPeringatan(formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  const statusBaru = formData.get("status") === "dibatalkan" ? "dibatalkan" : "berakhir";
  if (!id || !(await canManagePeringatan(auth.user, id))) redirect("/tidak-diizinkan");

  await withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE peringatan p SET status = $1, updated_by = $2, updated_at = NOW(),
              berlaku_sampai = CASE WHEN p.berlaku_sampai IS NULL OR p.berlaku_sampai > NOW() THEN NOW() ELSE p.berlaku_sampai END
       FROM kategori_bencana kt
       WHERE p.id = $3 AND p.status = 'aktif' AND kt.id = p.kategori_id
       RETURNING p.judul, kt.kode AS kategori_kode`,
      [statusBaru, auth.user.id, id]
    );
    if (!rows[0]) return;
    const wilayah = await client.query("SELECT kabupaten_id FROM peringatan_wilayah WHERE peringatan_id = $1", [id]);
    await logAktivitas(client, { userId: auth.user.id, aksi: statusBaru === "dibatalkan" ? "batalkan" : "akhiri", entitas: "peringatan", entitasId: id, keterangan: `${statusBaru === "dibatalkan" ? "Membatalkan" : "Mengakhiri"} ${kodePeringatan(id)}: ${rows[0].judul}` });
    await kirimNotifikasiWilayah(client, {
      kabupatenIds: wilayah.rows.map((r) => r.kabupaten_id),
      kategoriKode: rows[0].kategori_kode,
      tipe: "peringatan_berakhir",
      judul: statusBaru === "dibatalkan" ? "Peringatan dibatalkan" : "Peringatan berakhir",
      pesan: rows[0].judul,
      link: `/peringatan/${id}`,
      peringatanId: id,
      actorId: auth.user.id,
    });
  });

  revalidatePath("/", "layout");
  redirect("/dashboard/peringatan?pesan=diperbarui");
}
