"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword, homeFor } from "@/lib/auth";
import { createValidator, validatePassword } from "@/lib/validation";
import { BATAS_GAGAL_LOGIN, LAMA_KUNCI_MENIT, normalisasiEmail } from "@/lib/akun";

// Hash tiruan: dipakai saat email tidak terdaftar agar waktu respons tetap sama
// (mencegah penebakan email terdaftar dari lamanya proses).
const HASH_TIRUAN = "$2b$10$pbWuTrUuCsdwJsTqwqmgW.fj3gEtdTevijKaKYJkujzBD.fsXy7oi";
import { logAktivitas } from "@/lib/activity";

// Hanya izinkan redirect ke path internal (mencegah open redirect)
function safeNext(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export async function login(prevState, formData) {
  const v = createValidator(formData);
  const emailMentah = v.text("email", "Email", { required: true, max: 120 });
  const email = normalisasiEmail(emailMentah);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) v.fail("email", "Format email tidak valid. Contoh: nama@gmail.com");
  const password = v.rawValue("password");
  if (!password) v.fail("password", "Password wajib diisi.");
  else if (password.length > 200) v.fail("password", "Password terlalu panjang.");
  if (!v.ok()) return { errors: v.errors, fields: { email: emailMentah ?? "" } };

  const { rows } = await query(
    `SELECT id, password_hash, role, is_active, gagal_login, terkunci_sampai,
            CEIL(EXTRACT(EPOCH FROM (terkunci_sampai - NOW())) / 60)::int AS sisa_menit
     FROM users WHERE email = $1`,
    [email]
  );
  const user = rows[0];
  const gagal = { message: "Email atau password salah.", type: "error", fields: { email } };

  // Akun sedang dikunci karena terlalu banyak percobaan gagal
  if (user && user.terkunci_sampai && user.sisa_menit > 0) {
    return {
      message: `Terlalu banyak percobaan masuk yang gagal. Akun dikunci sementara, coba lagi dalam ${user.sisa_menit} menit.`,
      type: "error",
      fields: { email },
    };
  }

  const cocok = await verifyPassword(password, user?.password_hash ?? HASH_TIRUAN);
  if (!user || !cocok) {
    if (user) {
      // Catat kegagalan; setelah batas tercapai, kunci akun beberapa menit
      const { rows: r } = await query(
        `UPDATE users
         SET gagal_login = CASE WHEN gagal_login + 1 >= $2 THEN 0 ELSE gagal_login + 1 END,
             terkunci_sampai = CASE WHEN gagal_login + 1 >= $2 THEN NOW() + ($3 || ' minutes')::interval ELSE NULL END
         WHERE id = $1
         RETURNING gagal_login, terkunci_sampai`,
        [user.id, BATAS_GAGAL_LOGIN, String(LAMA_KUNCI_MENIT)]
      );
      if (r[0].terkunci_sampai) {
        await logAktivitas({ query }, { userId: user.id, aksi: "dikunci", entitas: "sesi", keterangan: `Akun dikunci ${LAMA_KUNCI_MENIT} menit setelah ${BATAS_GAGAL_LOGIN} kali gagal masuk` });
        return { message: `Password salah ${BATAS_GAGAL_LOGIN} kali. Demi keamanan, akun dikunci ${LAMA_KUNCI_MENIT} menit.`, type: "error", fields: { email } };
      }
      const sisa = BATAS_GAGAL_LOGIN - r[0].gagal_login;
      if (sisa <= 2) return { ...gagal, message: `Email atau password salah. Sisa ${sisa} percobaan sebelum akun dikunci sementara.` };
    }
    return gagal;
  }
  if (!user.is_active) {
    return { message: "Akun Anda dinonaktifkan oleh admin. Hubungi admin SIAGA untuk mengaktifkannya kembali.", type: "error", fields: { email } };
  }

  await query("UPDATE users SET gagal_login = 0, terkunci_sampai = NULL, last_login_at = NOW() WHERE id = $1", [user.id]);
  await createSession(user.id);
  await logAktivitas({ query }, { userId: user.id, aksi: "login", entitas: "sesi", keterangan: "Masuk ke sistem" });

  const next = safeNext(formData.get("next"));
  redirect(next ?? `${homeFor(user)}?pesan=masuk`);
}

// Pendaftaran hanya untuk masyarakat. Peran ditetapkan di server, bukan dari formulir.
export async function register(prevState, formData) {
  const v = createValidator(formData);
  const nama = v.nama("nama");
  const email = v.emailAkun("email");
  const noHp = v.noHp("no_hp");
  const password = validatePassword(v, "password", "konfirmasi", { konteks: { email, nama } });
  const pantauan = v.ids("pantauan");
  if (!v.bool("setuju")) v.fail("setuju", "Centang persetujuan untuk melanjutkan.");
  const fields = { nama: formData.get("nama") ?? "", email: formData.get("email") ?? "", no_hp: formData.get("no_hp") ?? "", pantauan };
  if (!v.ok()) return { errors: v.errors, message: "Periksa kembali isian yang ditandai.", type: "error", fields };

  const exists = await query("SELECT 1 FROM users WHERE email = $1", [email]);
  if (exists.rowCount > 0) {
    return { errors: { email: "Email sudah terdaftar. Silakan masuk, atau gunakan email lain." }, type: "error", fields };
  }

  const passwordHash = await hashPassword(password);
  const userId = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO users (nama, email, password_hash, role, no_hp)
       VALUES ($1, $2, $3, 'masyarakat', $4) RETURNING id`,
      [nama, email, passwordHash, noHp]
    );
    const id = rows[0].id;
    await client.query("INSERT INTO preferensi_notifikasi (user_id) VALUES ($1)", [id]);
    if (pantauan.length > 0) {
      // hanya kabupaten yang benar-benar ada yang disimpan
      await client.query(
        `INSERT INTO wilayah_pantauan (user_id, kabupaten_id)
         SELECT $1, id FROM kabupaten WHERE id = ANY($2::int[])`,
        [id, pantauan]
      );
    }
    await logAktivitas(client, { userId: id, aksi: "daftar", entitas: "pengguna", entitasId: id, keterangan: `Pendaftaran akun masyarakat: ${email}` });
    return id;
  });

  await createSession(userId);
  redirect("/akun?pesan=terdaftar");
}

export async function logout() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/?pesan=keluar");
}
