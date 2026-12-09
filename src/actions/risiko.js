"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db";
import { authorizeAction, canManageKabupaten } from "@/lib/auth";
import { createValidator } from "@/lib/validation";
import { logAktivitas, kirimNotifikasiWilayah } from "@/lib/activity";

// Menyimpan (tambah/ubah) informasi tingkat risiko untuk satu wilayah + jenis bencana
export async function simpanRisikoWilayah(prevState, formData) {
  const auth = await authorizeAction(["admin", "petugas"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const user = auth.user;

  const v = createValidator(formData);
  const kabupatenId = v.int("kabupaten_id", "Kabupaten/kota", { required: true, min: 1 });
  const kategori = v.oneOf("kategori", "Jenis bencana", ["banjir", "longsor"], { required: true });
  const risiko = v.oneOf("risiko", "Tingkat risiko", ["rendah", "sedang", "tinggi", "ekstrem"], { required: true });
  const deskripsi = v.text("deskripsi", "Deskripsi kondisi", { required: true, min: 10, max: 2000 });
  const faktor = v.text("faktor", "Faktor/alasan penilaian", { required: true, min: 10, max: 2000 });
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };
  if (!canManageKabupaten(user, kabupatenId)) return { message: "Wilayah ini di luar kewenangan Anda.", type: "error" };

  const { rows } = await query(
    `SELECT kb.nama AS kabupaten_nama, kt.id AS kategori_id, kt.nama AS kategori_nama,
            tr.id AS risiko_id, tr.nama AS risiko_nama,
            rw.id AS rw_id, rw.tingkat_risiko_id AS risiko_lama_id, trl.nama AS risiko_lama_nama
     FROM kabupaten kb
     JOIN kategori_bencana kt ON kt.kode = $2
     JOIN tingkat_risiko tr ON tr.kode = $3
     LEFT JOIN risiko_wilayah rw ON rw.kabupaten_id = kb.id AND rw.kategori_id = kt.id
     LEFT JOIN tingkat_risiko trl ON trl.id = rw.tingkat_risiko_id
     WHERE kb.id = $1`,
    [kabupatenId, kategori, risiko]
  );
  const ref = rows[0];
  if (!ref) return { message: "Data wilayah tidak ditemukan.", type: "error" };

  try {
    await withTransaction(async (client) => {
      let rwId = ref.rw_id;
      if (rwId) {
        await client.query(
          `UPDATE risiko_wilayah SET tingkat_risiko_id = $1, deskripsi = $2, faktor = $3, updated_by = $4, updated_at = NOW()
           WHERE id = $5`,
          [ref.risiko_id, deskripsi, faktor, user.id, rwId]
        );
      } else {
        const ins = await client.query(
          `INSERT INTO risiko_wilayah (kabupaten_id, kategori_id, tingkat_risiko_id, deskripsi, faktor, updated_by)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
          [kabupatenId, ref.kategori_id, ref.risiko_id, deskripsi, faktor, user.id]
        );
        rwId = ins.rows[0].id;
      }
      await client.query(
        `INSERT INTO risiko_wilayah_riwayat (risiko_wilayah_id, tingkat_lama_id, tingkat_baru_id, faktor, user_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [rwId, ref.risiko_lama_id, ref.risiko_id, faktor, user.id]
      );
      const perubahan = ref.risiko_lama_nama ? `${ref.risiko_lama_nama} → ${ref.risiko_nama}` : ref.risiko_nama;
      await logAktivitas(client, { userId: user.id, aksi: "ubah", entitas: "risiko", entitasId: rwId, keterangan: `Risiko ${ref.kategori_nama} ${ref.kabupaten_nama}: ${perubahan}` });
      if (ref.risiko_lama_id !== ref.risiko_id) {
        await kirimNotifikasiWilayah(client, {
          kabupatenIds: [kabupatenId], kategoriKode: kategori, tipe: "risiko",
          judul: "Tingkat risiko wilayah diperbarui",
          pesan: `Risiko ${ref.kategori_nama.toLowerCase()} di ${ref.kabupaten_nama}: ${perubahan}.`,
          link: "/risiko", actorId: user.id,
        });
      }
    });
  } catch (error) {
    console.error("[simpanRisikoWilayah]", error);
    return { message: "Gagal menyimpan tingkat risiko.", type: "error" };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard/risiko?pesan=diperbarui");
}
