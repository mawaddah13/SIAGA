// Password yang terlalu umum/mudah ditebak selalu ditolak
const PASSWORD_UMUM = new Set([
  "password", "password1", "password123", "12345678", "123456789", "1234567890", "87654321",
  "qwerty123", "qwertyuiop", "abc12345", "abcd1234", "11111111", "00000000", "iloveyou1",
  "admin1234", "bismillah", "bismillah1", "indonesia1", "sulawesi1", "makassar1",
]);

export const ATURAN_PASSWORD = [
  { id: "panjang", label: "Minimal 8 karakter", cek: (p) => p.length >= 8 },
  { id: "huruf", label: "Mengandung huruf", cek: (p) => /[A-Za-z]/.test(p) },
  { id: "angka", label: "Mengandung angka", cek: (p) => /\d/.test(p) },
];

export function normalisasiEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

// Merapikan spasi berlebih pada nama
export function rapikanNama(nama) {
  return String(nama ?? "").trim().replace(/\s+/g, " ");
}

// Mengubah 0812-3456 7890 / +62812... / 62812... menjadi 081234567890
export function normalisasiNoHp(noHp) {
  let s = String(noHp ?? "").replace(/[\s\-().]/g, "");
  if (s.startsWith("+62")) s = "0" + s.slice(3);
  else if (s.startsWith("62")) s = "0" + s.slice(2);
  return s;
}

export function cekNama(nama) {
  const n = rapikanNama(nama);
  if (!n) return "Nama lengkap wajib diisi.";
  if (n.length < 3) return "Nama minimal 3 karakter.";
  if (n.length > 100) return "Nama maksimal 100 karakter.";
  // Huruf (termasuk beraksen), spasi, titik, koma, apostrof, dan tanda hubung — mis. "drg. Hanni Pham, Sp.KG"
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ.,'’\- ]+$/.test(n)) return "Nama hanya boleh berisi huruf, spasi, titik, koma, apostrof, atau tanda hubung.";
  if ((n.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/g) ?? []).length < 3) return "Nama minimal mengandung 3 huruf.";
  return null;
}

export function cekEmail(email) {
  const e = normalisasiEmail(email);
  if (!e) return "Email wajib diisi.";
  if (e.length > 120) return "Email maksimal 120 karakter.";
  const [lokal, domain, lebih] = e.split("@");
  if (lebih !== undefined || !lokal || !domain) return "Format email tidak valid. Contoh: nama@gmail.com";
  if (!/^[a-z0-9._%+-]+$/.test(lokal) || lokal.startsWith(".") || lokal.endsWith(".") || lokal.includes("..")) {
    return "Bagian sebelum @ hanya boleh huruf, angka, titik, garis bawah, plus, atau tanda hubung.";
  }
  if (!/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(domain)) return "Domain email tidak valid. Contoh: nama@gmail.com";
  return null;
}

export function cekNoHp(noHp, { wajib = false } = {}) {
  const raw = String(noHp ?? "").trim();
  if (!raw) return wajib ? "Nomor HP wajib diisi." : null;
  const s = normalisasiNoHp(raw);
  if (!/^\d+$/.test(s)) return "Nomor HP hanya boleh berisi angka (boleh diawali +62).";
  if (!/^08\d{8,11}$/.test(s)) return "Nomor HP harus diawali 08 atau +62 dan terdiri dari 10–13 digit.";
  return null;
}

// emailAtauNama dipakai agar password tidak sama persis dengan email/nama pengguna
export function cekPassword(password, { email = "", nama = "" } = {}) {
  const p = String(password ?? "");
  if (!p) return "Password wajib diisi.";
  if (p.length > 72) return "Password maksimal 72 karakter.";
  for (const a of ATURAN_PASSWORD) if (!a.cek(p)) return `Password: ${a.label.toLowerCase()}.`;
  if (/^\s|\s$/.test(p)) return "Password tidak boleh diawali atau diakhiri spasi.";
  if (/(.)\1{5,}/.test(p)) return "Password tidak boleh berisi karakter yang sama berulang-ulang.";
  const kecil = p.toLowerCase();
  if (PASSWORD_UMUM.has(kecil)) return "Password ini terlalu umum dan mudah ditebak. Pilih yang lain.";
  const e = normalisasiEmail(email);
  if (e && (kecil === e || kecil === e.split("@")[0])) return "Password tidak boleh sama dengan email.";
  const n = rapikanNama(nama).toLowerCase().replace(/\s/g, "");
  if (n && kecil === n) return "Password tidak boleh sama dengan nama.";
  return null;
}

// Perkiraan kekuatan password untuk indikator di formulir (0–4)
export function kekuatanPassword(password) {
  const p = String(password ?? "");
  if (!p) return 0;
  let skor = 0;
  if (p.length >= 8) skor++;
  if (p.length >= 12) skor++;
  if (/[A-Za-z]/.test(p) && /\d/.test(p)) skor++;
  if (/[^A-Za-z0-9]/.test(p) || (/[a-z]/.test(p) && /[A-Z]/.test(p))) skor++;
  if (PASSWORD_UMUM.has(p.toLowerCase())) skor = 1;
  return Math.min(4, skor);
}

export const LABEL_KEKUATAN = ["", "Lemah", "Cukup", "Baik", "Kuat"];

// Penguncian akun setelah gagal masuk berulang
export const BATAS_GAGAL_LOGIN = 5;
export const LAMA_KUNCI_MENIT = 15;
