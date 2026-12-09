"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { query, withTransaction } from "@/lib/db";
import { authorizeAction, hashPassword, verifyPassword } from "@/lib/auth";
import { createValidator, validatePassword, parseId } from "@/lib/validation";
import { logAktivitas } from "@/lib/activity";

export async function updateProfil(prevState, formData) {
  const auth = await authorizeAction();
  if (auth.error) return { message: auth.error, type: "error" };
  const v = createValidator(formData);
  const nama = v.nama("nama");
  const noHp = v.noHp("no_hp", { wajib: auth.user.role === "petugas" });
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  await query("UPDATE users SET nama = $1, no_hp = $2, updated_at = NOW() WHERE id = $3", [nama, noHp, auth.user.id]);
  revalidatePath("/", "layout");
  return { ok: true, message: "Profil berhasil diperbarui.", type: "success" };
}

export async function gantiPassword(prevState, formData) {
  const auth = await authorizeAction();
  if (auth.error) return { message: auth.error, type: "error" };
  const v = createValidator(formData);
  const lama = v.rawValue("password_lama");
  if (!lama) v.fail("password_lama", "Password saat ini wajib diisi.");
  const baru = validatePassword(v, "password", "konfirmasi", { konteks: { email: auth.user.email, nama: auth.user.nama } });
  if (lama && baru && lama === baru) v.fail("password", "Password baru harus berbeda dari password saat ini.");
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error" };

  const { rows } = await query("SELECT password_hash FROM users WHERE id = $1", [auth.user.id]);
  if (!(await verifyPassword(lama, rows[0].password_hash))) return { errors: { password_lama: "Password saat ini salah." }, type: "error" };

  await withTransaction(async (client) => {
    await client.query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [await hashPassword(baru), auth.user.id]);
    // Sesi lain (perangkat lain) dikeluarkan; sesi saat ini tetap aktif
    await client.query("DELETE FROM sessions WHERE user_id = $1 AND id <> COALESCE($2, 0)", [auth.user.id, auth.user.session_id ?? null]);
    await logAktivitas(client, { userId: auth.user.id, aksi: "ubah", entitas: "pengguna", entitasId: auth.user.id, keterangan: "Mengganti password akun sendiri" });
  });
  return { ok: true, message: "Password berhasil diganti.", type: "success", resetKey: Date.now() };
}

// Masyarakat: menyimpan daftar wilayah pantauan (checkbox)
export async function simpanPantauan(prevState, formData) {
  const auth = await authorizeAction(["masyarakat"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const ids = createValidator(formData).ids("pantauan");

  await withTransaction(async (client) => {
    await client.query("DELETE FROM wilayah_pantauan WHERE user_id = $1", [auth.user.id]);
    if (ids.length > 0) {
      await client.query(
        "INSERT INTO wilayah_pantauan (user_id, kabupaten_id) SELECT $1, id FROM kabupaten WHERE id = ANY($2::int[])",
        [auth.user.id, ids]
      );
    }
  });
  revalidatePath("/", "layout");
  return { ok: true, message: ids.length ? `${ids.length} wilayah pantauan disimpan.` : "Wilayah pantauan dikosongkan.", type: "success" };
}

// Masyarakat: tombol "Pantau wilayah ini" di peta/detail kejadian/risiko
export async function togglePantauan(formData) {
  const auth = await authorizeAction(["masyarakat"]);
  const back = formData.get("kembali");
  const backPath = typeof back === "string" && back.startsWith("/") && !back.startsWith("//") ? back : "/akun";
  if (auth.error) redirect(`/login?next=${encodeURIComponent(backPath)}`);

  const kabupatenId = parseId(formData.get("kabupaten_id"));
  if (kabupatenId) {
    const del = await query("DELETE FROM wilayah_pantauan WHERE user_id = $1 AND kabupaten_id = $2", [auth.user.id, kabupatenId]);
    if (del.rowCount === 0) {
      await query(
        "INSERT INTO wilayah_pantauan (user_id, kabupaten_id) SELECT $1, id FROM kabupaten WHERE id = $2 ON CONFLICT DO NOTHING",
        [auth.user.id, kabupatenId]
      );
    }
  }
  revalidatePath("/", "layout");
  redirect(backPath);
}

export async function simpanPreferensi(prevState, formData) {
  const auth = await authorizeAction(["masyarakat"]);
  if (auth.error) return { message: auth.error, type: "error" };
  const v = createValidator(formData);
  const pref = {
    kejadian: v.bool("notif_kejadian"),
    perkembangan: v.bool("notif_perkembangan"),
    peringatan: v.bool("notif_peringatan"),
    banjir: v.bool("notif_banjir"),
    longsor: v.bool("notif_longsor"),
  };
  if (!pref.banjir && !pref.longsor) {
    return { message: "Pilih minimal satu jenis bencana (banjir atau tanah longsor).", type: "error" };
  }

  await query(
    `INSERT INTO preferensi_notifikasi (user_id, notif_kejadian, notif_perkembangan, notif_peringatan, notif_banjir, notif_longsor)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id) DO UPDATE SET
       notif_kejadian = EXCLUDED.notif_kejadian, notif_perkembangan = EXCLUDED.notif_perkembangan,
       notif_peringatan = EXCLUDED.notif_peringatan, notif_banjir = EXCLUDED.notif_banjir,
       notif_longsor = EXCLUDED.notif_longsor, updated_at = NOW()`,
    [auth.user.id, pref.kejadian, pref.perkembangan, pref.peringatan, pref.banjir, pref.longsor]
  );
  return { ok: true, message: "Pengaturan notifikasi disimpan.", type: "success" };
}

// Notifikasi (semua peran)
export async function tandaiDibaca(formData) {
  const auth = await authorizeAction();
  if (auth.error) return;
  const id = parseId(formData.get("id"));
  if (id) await query("UPDATE notifikasi SET is_read = TRUE WHERE id = $1 AND user_id = $2", [id, auth.user.id]);
  revalidatePath("/", "layout");
}

export async function tandaiSemuaDibaca() {
  const auth = await authorizeAction();
  if (auth.error) return;
  await query("UPDATE notifikasi SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE", [auth.user.id]);
  revalidatePath("/", "layout");
}

// Membuka notifikasi: tandai dibaca lalu menuju tautannya
export async function bukaNotifikasi(formData) {
  const auth = await authorizeAction();
  if (auth.error) redirect("/login?sesi=habis");
  const id = parseId(formData.get("id"));
  const { rows } = await query(
    "UPDATE notifikasi SET is_read = TRUE WHERE id = $1 AND user_id = $2 RETURNING link",
    [id, auth.user.id]
  );
  revalidatePath("/", "layout");
  const link = rows[0]?.link;
  redirect(link && link.startsWith("/") ? link : "/notifikasi");
}
