import { cekNama, cekEmail, cekNoHp, cekPassword, rapikanNama, normalisasiEmail, normalisasiNoHp } from "@/lib/akun";

export function createValidator(formData) {
  const errors = {};
  const raw = (name) => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const fail = (name, message) => {
    if (!errors[name]) errors[name] = message;
    return null;
  };

  return {
    errors,
    fail,
    rawValue: (name) => {
      const value = formData.get(name);
      return typeof value === "string" ? value : "";
    },
    ok: () => Object.keys(errors).length === 0,

    text(name, label, { required = false, min = 0, max = 255 } = {}) {
      const value = raw(name);
      if (!value) return required ? fail(name, `${label} wajib diisi.`) : null;
      if (value.length < min) return fail(name, `${label} minimal ${min} karakter.`);
      if (value.length > max) return fail(name, `${label} maksimal ${max} karakter.`);
      return value;
    },

    email(name, label = "Email", { required = true } = {}) {
      const value = raw(name).toLowerCase();
      if (!value) return required ? fail(name, `${label} wajib diisi.`) : null;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || value.length > 150) {
        return fail(name, `Format ${label.toLowerCase()} tidak valid.`);
      }
      return value;
    },

    int(name, label, { required = false, min, max } = {}) {
      const value = raw(name);
      if (!value) return required ? fail(name, `${label} wajib diisi.`) : null;
      if (!/^-?\d+$/.test(value)) return fail(name, `${label} harus berupa bilangan bulat.`);
      const n = Number(value);
      if (min !== undefined && n < min) return fail(name, `${label} minimal ${min}.`);
      if (max !== undefined && n > max) return fail(name, `${label} maksimal ${max}.`);
      return n;
    },

    decimal(name, label, { required = false, min, max } = {}) {
      const value = raw(name).replace(",", ".");
      if (!value) return required ? fail(name, `${label} wajib diisi.`) : null;
      if (!/^-?\d+(\.\d+)?$/.test(value)) return fail(name, `${label} harus berupa angka.`);
      const n = Number(value);
      if (min !== undefined && n < min) return fail(name, `${label} minimal ${min}.`);
      if (max !== undefined && n > max) return fail(name, `${label} maksimal ${max}.`);
      return n;
    },

    oneOf(name, label, options, { required = false } = {}) {
      const value = raw(name);
      if (!value) return required ? fail(name, `${label} wajib dipilih.`) : null;
      if (!options.includes(value)) return fail(name, `${label} tidak valid.`);
      return value;
    },

    // Input datetime-local ("2026-12-08T09:30") dianggap waktu WITA (UTC+8).
    datetime(name, label, { required = false } = {}) {
      const value = raw(name);
      if (!value) return required ? fail(name, `${label} wajib diisi.`) : null;
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return fail(name, `Format ${label.toLowerCase()} tidak valid.`);
      const date = new Date(`${value}:00+08:00`);
      if (Number.isNaN(date.getTime())) return fail(name, `${label} tidak valid.`);
      return date;
    },

    // ----- isian akun (aturan sama dengan pengecekan langsung di formulir, lihat lib/akun.js) -----
    nama(name = "nama") {
      const msg = cekNama(raw(name));
      return msg ? fail(name, msg) : rapikanNama(raw(name));
    },

    emailAkun(name = "email") {
      const msg = cekEmail(raw(name));
      return msg ? fail(name, msg) : normalisasiEmail(raw(name));
    },

    noHp(name = "no_hp", { wajib = false } = {}) {
      const msg = cekNoHp(raw(name), { wajib });
      if (msg) return fail(name, msg);
      return raw(name) ? normalisasiNoHp(raw(name)) : null;
    },

    ids(name) {
      return formData
        .getAll(name)
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n > 0);
    },

    bool(name) {
      return formData.get(name) === "on" || formData.get(name) === "true";
    },
  };
}

// Memeriksa password baru + konfirmasinya. konteks = { email, nama } agar password tidak sama dengan keduanya.
export function validatePassword(v, name = "password", confirmName = "konfirmasi", { required = true, konteks = {} } = {}) {
  const password = typeof v.rawValue === "function" ? v.rawValue(name) : null;
  const nilai = password ?? v.text(name, "Password", { required, max: 200 });
  if (!nilai) {
    if (required) v.fail(name, "Password wajib diisi.");
    return null;
  }
  const msg = cekPassword(nilai, konteks);
  if (msg) return v.fail(name, msg);
  if (confirmName) {
    const confirm = v.text(confirmName, "Konfirmasi password", { required: true, max: 200 });
    if (confirm && confirm !== nilai) return v.fail(confirmName, "Konfirmasi password tidak sama.");
  }
  return nilai;
}

// Mengambil id positif dari string (mis. params.id). Mengembalikan null bila tidak valid.
export function parseId(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null;
}
