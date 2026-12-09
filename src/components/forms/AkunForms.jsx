"use client";
import { useState } from "react";
import { useServerForm, SubmitButton, ActionToast } from "../client";
import { Field, inputCls, btn, cx } from "../ui";
import { updateProfil, gantiPassword, simpanPantauan, simpanPreferensi } from "@/actions/akun";
import { PasswordInput, KekuatanPassword } from "./AuthForms";

export function ProfilForm({ user }) {
  const { state, pending, onSubmit, errors } = useServerForm(updateProfil);
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      <Field label="Nama" name="nama" required error={errors.nama}>
        <input id="nama" name="nama" defaultValue={user.nama} className={inputCls} />
      </Field>
      <Field label="Email" name="email" hint="Email tidak dapat diubah sendiri. Hubungi admin bila perlu.">
        <input id="email" value={user.email} disabled className={inputCls} readOnly />
      </Field>
      <Field label="Nomor HP" name="no_hp" error={errors.no_hp}>
        <input id="no_hp" name="no_hp" inputMode="tel" placeholder="0812xxxxxxxx" defaultValue={user.no_hp ?? ""} className={inputCls} />
      </Field>
      <SubmitButton pending={pending}>Simpan profil</SubmitButton>
    </form>
  );
}

// Password baru + ulangi, dengan indikator kekuatan dan daftar syarat
export function PasswordBaru({ errors = {}, label = "Password baru", wajib = true, hint }) {
  const [pw, setPw] = useState("");
  const [ulang, setUlang] = useState("");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={label} name="password" required={wajib} error={errors.password} hint={hint}>
        <PasswordInput name="password" invalid={errors.password} autoComplete="new-password" bind={{ value: pw, onChange: (e) => setPw(e.target.value) }} />
        {pw && <KekuatanPassword password={pw} />}
      </Field>
      <Field label="Ulangi password" name="konfirmasi" required={wajib || Boolean(pw)} error={errors.konfirmasi ?? (ulang && ulang !== pw ? "Konfirmasi password tidak sama." : null)}>
        <PasswordInput name="konfirmasi" invalid={errors.konfirmasi} autoComplete="new-password" bind={{ value: ulang, onChange: (e) => setUlang(e.target.value) }} />
      </Field>
    </div>
  );
}

export function PasswordForm() {
  const { state, pending, onSubmit, errors } = useServerForm(gantiPassword);
  return (
    <form key={state.resetKey ?? "awal"} onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      <Field label="Password saat ini" name="password_lama" error={errors.password_lama}>
        <PasswordInput name="password_lama" invalid={errors.password_lama} autoComplete="current-password" />
      </Field>
      <PasswordBaru errors={errors} />
      <SubmitButton pending={pending} className={btn.secondary}>Ganti password</SubmitButton>
    </form>
  );
}

export function PantauanForm({ kabupaten, selectedIds }) {
  const { state, pending, onSubmit } = useServerForm(simpanPantauan);
  const [selected, setSelected] = useState(new Set(selectedIds.map(String)));
  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <ActionToast state={state} />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {kabupaten.map((k) => {
          const on = selected.has(String(k.id));
          return (
            <label key={k.id} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition", on ? "border-accent/50 bg-accent/10" : "border-line hover:border-white/25")}>
              <input type="checkbox" name="pantauan" value={k.id} checked={on} onChange={() => toggle(String(k.id))} className="accent-aurora" />
              {k.nama}
            </label>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">{selected.size} wilayah dipilih</p>
        <SubmitButton pending={pending}>Simpan wilayah pantauan</SubmitButton>
      </div>
    </form>
  );
}

const PREF = [
  ["notif_kejadian", "Kejadian baru", "Saat petugas mencatat kejadian baru di wilayah pantauan."],
  ["notif_perkembangan", "Perkembangan kejadian", "Perubahan status atau tingkat risiko kejadian."],
  ["notif_peringatan", "Peringatan dini", "Peringatan diterbitkan, diperbarui, atau berakhir."],
  ["notif_banjir", "Banjir", "Terima notifikasi untuk kejadian banjir."],
  ["notif_longsor", "Tanah longsor", "Terima notifikasi untuk kejadian tanah longsor."],
];

export function PreferensiForm({ pref }) {
  const { state, pending, onSubmit } = useServerForm(simpanPreferensi);
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <ActionToast state={state} />
      {PREF.map(([name, label, desc], i) => (
        <label key={name} className={cx("flex cursor-pointer items-start justify-between gap-4 rounded-xl glass-soft px-4 py-3 transition hover:border-white/20", i === 3 && "mt-5")}>
          <span>
            <span className="block text-sm font-medium">{label}</span>
            <span className="block text-xs text-muted">{desc}</span>
          </span>
          <span className="relative mt-0.5 inline-flex">
            <input type="checkbox" name={name} defaultChecked={pref?.[name] ?? true} className="peer sr-only" />
            <span className="h-6 w-11 rounded-full bg-white/10 transition peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50" />
            <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 peer-checked:translate-x-5" />
          </span>
        </label>
      ))}
      <div className="pt-2">
        <SubmitButton pending={pending}>Simpan pengaturan</SubmitButton>
      </div>
    </form>
  );
}
