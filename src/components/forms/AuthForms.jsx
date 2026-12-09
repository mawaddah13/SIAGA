"use client";
// Formulir masuk & daftar dengan pengecekan langsung saat mengetik.
// Aturannya sama persis dengan pemeriksaan di server (lib/akun.js), jadi pesan yang muncul konsisten.
import Link from "next/link";
import { useMemo, useState } from "react";
import { FiEye, FiEyeOff, FiAlertCircle, FiCheck, FiX, FiSearch, FiAlertTriangle } from "react-icons/fi";
import { useServerForm, SubmitButton } from "../client";
import { Field, inputCls, cx, btn } from "../ui";
import { login, register } from "@/actions/auth";
import {
  cekNama, cekEmail, cekNoHp, cekPassword, kekuatanPassword, LABEL_KEKUATAN, ATURAN_PASSWORD,
} from "@/lib/akun";

// Nilai, status "sudah disentuh", dan error satu isian
function useIsian(awal, cek) {
  const [value, setValue] = useState(awal);
  const [touched, setTouched] = useState(false);
  const error = touched ? cek(value) : null;
  return {
    value,
    error,
    touch: () => setTouched(true),
    bind: {
      value,
      onChange: (e) => setValue(e.target.value),
      onBlur: () => value && setTouched(true),
    },
  };
}

export function PasswordInput({ name, invalid, autoComplete, bind = {}, placeholder }) {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const cekCaps = (e) => setCaps(Boolean(e.getModifierState?.("CapsLock")));
  return (
    <>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={cx(inputCls, "pr-11")}
          aria-invalid={invalid ? "true" : undefined}
          onKeyUp={cekCaps}
          onKeyDown={cekCaps}
          {...bind}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted transition hover:text-ink"
          aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
        >
          {show ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
        </button>
      </div>
      {caps && (
        <p className="animate-fade-in mt-1.5 flex items-center gap-1.5 text-xs text-warn-waspada">
          <FiAlertTriangle className="h-3.5 w-3.5" /> Caps Lock sedang aktif
        </p>
      )}
    </>
  );
}

function Alert({ message, type = "error" }) {
  if (!message) return null;
  return (
    <div
      className={cx(
        "animate-fade-in flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm",
        type === "error" ? "border-red-400/30 bg-red-500/10 text-red-100" : "border-aurora/30 bg-aurora/10 text-ink"
      )}
      role="alert"
    >
      <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {message}
    </div>
  );
}

// masuk
export function LoginForm({ next }) {
  const { state, pending, onSubmit, errors } = useServerForm(login);
  const email = useIsian("", (v) => (!v.trim() ? "Email wajib diisi." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "Format email tidak valid. Contoh: nama@gmail.com"));
  const password = useIsian("", (v) => (!v ? "Password wajib diisi." : null));

  const kirim = (e) => {
    email.touch();
    password.touch();
    const salah = !email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) || !password.value;
    if (salah) return e.preventDefault();
    onSubmit(e);
  };

  return (
    <form onSubmit={kirim} className="space-y-4" noValidate>
      <Alert message={state.message} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email" name="email" error={email.error ?? errors.email}>
        <input id="email" name="email" type="email" autoComplete="username" inputMode="email" placeholder="nama@gmail.com" className={inputCls} aria-invalid={email.error || errors.email ? "true" : undefined} {...email.bind} />
      </Field>
      <Field label="Password" name="password" error={password.error ?? errors.password}>
        <PasswordInput name="password" invalid={password.error || errors.password} autoComplete="current-password" bind={password.bind} />
      </Field>
      <SubmitButton pending={pending} pendingText="Memeriksa..." className={cx(btn.primary, "w-full py-3")}>
        Masuk
      </SubmitButton>
      <p className="text-center text-sm text-muted">
        Belum punya akun? <Link href="/daftar" className="text-aurora hover:underline">Daftar sebagai masyarakat</Link>
      </p>
      <p className="text-center text-xs text-muted/80">Demi keamanan, akun dikunci 15 menit setelah 5 kali salah password.</p>
    </form>
  );
}

// daftar (khusus masyarakat)
export function KekuatanPassword({ password }) {
  const skor = kekuatanPassword(password);
  const warna = ["bg-white/15", "bg-red-400", "bg-warn-waspada", "bg-aurora-2", "bg-aurora"][skor];
  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={cx("h-1.5 flex-1 rounded-full transition-colors duration-300", n <= skor ? warna : "bg-white/10")} />
          ))}
        </div>
        <span className="w-12 text-right text-[11px] text-muted">{password ? LABEL_KEKUATAN[skor] : ""}</span>
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
        {ATURAN_PASSWORD.map((a) => {
          const ok = a.cek(password);
          return (
            <li key={a.id} className={cx("flex items-center gap-1 transition-colors", ok ? "text-aurora" : "text-muted")}>
              {ok ? <FiCheck className="h-3 w-3" /> : <FiX className="h-3 w-3" />} {a.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DaftarForm({ kabupaten }) {
  const { state, pending, onSubmit, errors } = useServerForm(register);
  const nama = useIsian("", cekNama);
  const email = useIsian("", cekEmail);
  const noHp = useIsian("", (v) => cekNoHp(v));
  const password = useIsian("", (v) => cekPassword(v, { email: email.value, nama: nama.value }));
  const konfirmasi = useIsian("", (v) => (!v ? "Ulangi password." : v !== password.value ? "Konfirmasi password tidak sama." : null));
  const [setuju, setSetuju] = useState(false);
  const [setujuTouched, setSetujuTouched] = useState(false);
  const [cari, setCari] = useState("");
  const [pilih, setPilih] = useState([]);
  const tampil = useMemo(() => kabupaten.filter((k) => k.nama.toLowerCase().includes(cari.trim().toLowerCase())), [kabupaten, cari]);

  const kirim = (e) => {
    [nama, email, noHp, password, konfirmasi].forEach((f) => f.touch());
    setSetujuTouched(true);
    const salah =
      cekNama(nama.value) || cekEmail(email.value) || cekNoHp(noHp.value) ||
      cekPassword(password.value, { email: email.value, nama: nama.value }) ||
      !konfirmasi.value || konfirmasi.value !== password.value || !setuju;
    if (salah) return e.preventDefault();
    onSubmit(e);
  };
  const errSetuju = (setujuTouched && !setuju ? "Centang persetujuan untuk melanjutkan." : null) ?? errors.setuju;

  return (
    <form onSubmit={kirim} className="space-y-4" noValidate>
      <Alert message={state.message} />
      <Field label="Nama lengkap" name="nama" required error={nama.error ?? errors.nama}>
        <input id="nama" name="nama" autoComplete="name" placeholder="Mis. Hanni Pham" className={inputCls} aria-invalid={nama.error || errors.nama ? "true" : undefined} {...nama.bind} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" name="email" required error={email.error ?? errors.email} hint="Dipakai untuk masuk. Huruf besar otomatis dijadikan kecil.">
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="nama@gmail.com" className={inputCls} aria-invalid={email.error || errors.email ? "true" : undefined} {...email.bind} />
        </Field>
        <Field label="Nomor HP" name="no_hp" error={noHp.error ?? errors.no_hp} hint="Opsional. Diawali 08 atau +62.">
          <input id="no_hp" name="no_hp" inputMode="tel" autoComplete="tel" placeholder="0812xxxxxxxx" className={inputCls} aria-invalid={noHp.error || errors.no_hp ? "true" : undefined} {...noHp.bind} />
        </Field>
        <Field label="Password" name="password" required error={password.error ?? errors.password}>
          <PasswordInput name="password" invalid={password.error || errors.password} autoComplete="new-password" bind={password.bind} />
          <KekuatanPassword password={password.value} />
        </Field>
        <Field label="Ulangi password" name="konfirmasi" required error={konfirmasi.error ?? errors.konfirmasi}>
          <PasswordInput name="konfirmasi" invalid={konfirmasi.error || errors.konfirmasi} autoComplete="new-password" bind={konfirmasi.bind} />
          {konfirmasi.value && konfirmasi.value === password.value && (
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-aurora"><FiCheck className="h-3 w-3" /> Password cocok</p>
          )}
        </Field>
      </div>
      <Field label="Wilayah yang ingin dipantau" name="pantauan" hint={`Opsional, dapat diubah kapan saja. ${pilih.length ? `${pilih.length} wilayah dipilih.` : ""}`}>
        <div className="glass-soft rounded-2xl">
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
            <FiSearch className="h-3.5 w-3.5 text-muted" />
            <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari kabupaten/kota" className="w-full bg-transparent py-1 text-sm outline-none placeholder:text-muted/60" aria-label="Cari wilayah" />
          </div>
          <div className="grid max-h-44 grid-cols-1 gap-0.5 overflow-y-auto p-2 sm:grid-cols-2">
            {kabupaten.map((k) => (
              <label key={k.id} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ink/80 transition hover:bg-white/[0.05]", !tampil.includes(k) && "hidden")}>
                <input
                  type="checkbox"
                  name="pantauan"
                  value={k.id}
                  checked={pilih.includes(k.id)}
                  onChange={(e) => setPilih((p) => (e.target.checked ? [...p, k.id] : p.filter((x) => x !== k.id)))}
                  className="h-4 w-4 accent-aurora"
                />
                {k.nama}
              </label>
            ))}
            {tampil.length === 0 && <p className="px-2 py-1.5 text-sm text-muted">Tidak ditemukan.</p>}
          </div>
        </div>
      </Field>
      <Field name="setuju" error={errSetuju}>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink/80">
          <input type="checkbox" name="setuju" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} className="mt-0.5 h-4 w-4 accent-aurora" />
          <span>Saya memahami bahwa SIAGA adalah sistem informasi pendukung. Untuk keadaan darurat, saya tetap menghubungi 112 atau posko BPBD setempat.</span>
        </label>
      </Field>
      <SubmitButton pending={pending} pendingText="Membuat akun..." className={cx(btn.primary, "w-full py-3")}>
        Buat akun
      </SubmitButton>
      <p className="text-center text-sm text-muted">
        Sudah punya akun? <Link href="/login" className="text-aurora hover:underline">Masuk</Link>
      </p>
    </form>
  );
}
