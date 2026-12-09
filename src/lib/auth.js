// Autentikasi berbasis sesi yang disimpan di database.

import crypto from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { query } from "./db";

const COOKIE_NAME = "siaga_session";
const SESSION_HOURS = Number(process.env.SESSION_DURATION_HOURS) || 8;

const sha256 = (text) => crypto.createHash("sha256").update(text).digest("hex");

export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Dipanggil dari Server Action (login/daftar) karena hanya di sana cookie boleh diubah.
export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);

  await query("DELETE FROM sessions WHERE expires_at < NOW()");
  await query("INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)", [
    userId,
    sha256(token),
    expiresAt,
  ]);
  await query("UPDATE users SET last_login_at = NOW() WHERE id = $1", [userId]);

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true, // tidak bisa dibaca JavaScript di browser
    sameSite: "lax", // tidak dikirim pada permintaan lintas situs (mengurangi CSRF)
    secure: process.env.NODE_ENV === "production", // hanya HTTPS saat produksi
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = $1", [sha256(token)]);
  store.delete(COOKIE_NAME);
}

// Pengguna yang sedang login (atau null). `cache` mencegah query berulang dalam satu request.
export const getCurrentUser = cache(async () => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const { rows } = await query(
    `SELECT u.id, u.nama, u.email, u.role, u.kabupaten_id, kb.nama AS kabupaten_nama, s.id AS session_id
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN kabupaten kb ON kb.id = u.kabupaten_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW() AND u.is_active = TRUE`,
    [sha256(token)]
  );
  return rows[0] ?? null;
});

async function hasSessionCookie() {
  const store = await cookies();
  return Boolean(store.get(COOKIE_NAME)?.value);
}

/**
 * Untuk halaman (Server Component). Mengarahkan ke login bila belum masuk/sesi habis,
 * atau ke halaman "tidak diizinkan" bila perannya tidak sesuai.
 */
export async function requireUser(roles, nextPath) {
  const user = await getCurrentUser();
  if (!user) {
    const reason = (await hasSessionCookie()) ? "habis" : "perlu";
    const next = nextPath ? `&next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login?sesi=${reason}${next}`);
  }
  if (roles && !roles.includes(user.role)) redirect("/tidak-diizinkan");
  return user;
}

/**
 * Untuk Server Action. Mengembalikan { user } atau { error }.
 * Setiap action yang mengubah data wajib memanggil ini terlebih dahulu.
 */
export async function authorizeAction(roles) {
  const user = await getCurrentUser();
  if (!user) return { error: "Sesi Anda telah berakhir. Silakan masuk kembali." };
  if (roles && !roles.includes(user.role)) return { error: "Anda tidak memiliki hak akses untuk tindakan ini." };
  return { user };
}

// Aturan kewenangan: admin semua wilayah, petugas hanya wilayah tugasnya.
export function canManageKabupaten(user, kabupatenId) {
  if (!user) return false;
  if (user.role === "admin") return true;
  return user.role === "petugas" && Number(user.kabupaten_id) === Number(kabupatenId);
}

export function homeFor(user) {
  return user?.role === "masyarakat" ? "/" : "/dashboard";
}
