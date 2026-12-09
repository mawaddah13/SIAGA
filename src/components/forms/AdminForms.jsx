"use client";
// Formulir halaman admin: pengguna, wilayah, data referensi, informasi publik.
import Link from "next/link";
import { useState } from "react";
import { useServerForm, SubmitButton, ActionToast } from "../client";
import { Field, inputCls, btn } from "../ui";
import {
  simpanPengguna, updateKabupaten, simpanKecamatan, simpanReferensi, simpanInformasi,
} from "@/actions/admin";
import Select from "@/components/Select";
import { PasswordBaru } from "./AkunForms";

// Dipakai di dalam pop up (ModalForm). batalHref: alamat saat menekan Batal.
export function PenggunaForm({ initial = null, kabupaten, batalHref = "/dashboard/pengguna" }) {
  const { state, pending, onSubmit, errors } = useServerForm(simpanPengguna);
  const [role, setRole] = useState(initial?.role ?? "petugas");
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama" name="nama" required error={errors.nama}>
          <input id="nama" name="nama" defaultValue={initial?.nama} className={inputCls} />
        </Field>
        <Field label="Email" name="email" required error={errors.email}>
          <input id="email" name="email" type="email" defaultValue={initial?.email} className={inputCls} />
        </Field>
        <Field label="Nomor HP" name="no_hp" error={errors.no_hp}>
          <input id="no_hp" name="no_hp" inputMode="tel" placeholder="0812xxxxxxxx" defaultValue={initial?.no_hp ?? ""} className={inputCls} />
        </Field>
        <Field label="Peran" name="role" required error={errors.role}>
          <Select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value)} className={inputCls}>
            <option value="petugas">Petugas</option>
            <option value="admin">Admin</option>
            <option value="masyarakat">Masyarakat</option>
          </Select>
        </Field>
        {role === "petugas" && (
          <Field label="Wilayah tugas" name="kabupaten_id" required error={errors.kabupaten_id} className="animate-fade-in">
            <Select id="kabupaten_id" name="kabupaten_id" defaultValue={initial?.kabupaten_id ?? ""} className={inputCls}>
              <option value="">Pilih kabupaten/kota</option>
              {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </Select>
          </Field>
        )}
        <div className="sm:col-span-2">
          <PasswordBaru
            errors={errors}
            label={initial ? "Password baru (atur ulang)" : "Password"}
            wajib={!initial}
            hint={initial ? "Kosongkan jika tidak diubah. Mengganti password akan mengeluarkan pengguna dari semua perangkat." : undefined}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
        <Link href={batalHref} scroll={false} className={btn.secondary}>Batal</Link>
        <SubmitButton pending={pending}>Simpan akun</SubmitButton>
      </div>
    </form>
  );
}

export function KabupatenForm({ kab }) {
  const { state, pending, onSubmit, errors } = useServerForm(updateKabupaten);
  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-4 sm:items-end" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="id" value={kab.id} />
      <Field label="Ibu kota" name="ibu_kota" error={errors.ibu_kota}>
        <input id="ibu_kota" name="ibu_kota" defaultValue={kab.ibu_kota ?? ""} className={inputCls} />
      </Field>
      <Field label="Latitude pusat" name="latitude" error={errors.latitude}>
        <input id="latitude" name="latitude" defaultValue={kab.latitude} className={inputCls} />
      </Field>
      <Field label="Longitude pusat" name="longitude" error={errors.longitude}>
        <input id="longitude" name="longitude" defaultValue={kab.longitude} className={inputCls} />
      </Field>
      <SubmitButton pending={pending} className={btn.secondary}>Simpan</SubmitButton>
    </form>
  );
}

export function KecamatanForm({ kabupatenId, kecamatan = null, compact = false }) {
  const { state, pending, onSubmit, errors } = useServerForm(simpanKecamatan);
  return (
    <form key={kecamatan ? kecamatan.id : state.resetKey ?? "baru"} onSubmit={onSubmit} className="flex items-start gap-2" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="kabupaten_id" value={kabupatenId} />
      {kecamatan && <input type="hidden" name="id" value={kecamatan.id} />}
      <div className="flex-1">
        <input name="nama" defaultValue={kecamatan?.nama ?? ""} placeholder="Nama kecamatan baru" aria-label="Nama kecamatan" className={compact ? `${inputCls} py-1.5` : inputCls} />
        {errors.nama && <p className="mt-1 text-xs text-red-300">{errors.nama}</p>}
      </div>
      <SubmitButton pending={pending} className={compact ? btn.small : btn.primary} pendingText="...">
        {kecamatan ? "Ubah" : "Tambah"}
      </SubmitButton>
    </form>
  );
}

export function ReferensiForm({ tabel, item, keteranganKey }) {
  const { state, pending, onSubmit, errors } = useServerForm(simpanReferensi);
  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-start" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="tabel" value={tabel} />
      <input type="hidden" name="id" value={item.id} />
      <div>
        <input name="nama" defaultValue={item.nama} aria-label="Nama" className={inputCls} />
        {errors.nama && <p className="mt-1 text-xs text-red-300">{errors.nama}</p>}
      </div>
      <div>
        <textarea name="keterangan" rows={2} defaultValue={item[keteranganKey] ?? ""} aria-label="Keterangan" className={inputCls} />
        {errors.keterangan && <p className="mt-1 text-xs text-red-300">{errors.keterangan}</p>}
      </div>
      <SubmitButton pending={pending} className={btn.secondary}>Simpan</SubmitButton>
    </form>
  );
}

// Dipakai di dalam pop up (ModalForm)
export function InformasiForm({ initial = null }) {
  const { state, pending, onSubmit, errors } = useServerForm(simpanInformasi);
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Judul" name="judul" required error={errors.judul} className="sm:col-span-2">
          <input id="judul" name="judul" defaultValue={initial?.judul} className={inputCls} />
        </Field>
        <Field label="Jenis" name="tipe" required error={errors.tipe}>
          <Select id="tipe" name="tipe" defaultValue={initial?.tipe ?? "edukasi"} className={inputCls}>
            <option value="edukasi">Edukasi</option>
            <option value="pengumuman">Pengumuman</option>
          </Select>
        </Field>
        <Field label="Isi" name="isi" required error={errors.isi} className="sm:col-span-3">
          <textarea id="isi" name="isi" rows={4} defaultValue={initial?.isi} className={inputCls} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_published" defaultChecked={initial?.is_published ?? true} className="accent-aurora" /> Tampilkan di halaman publik
      </label>
      <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
        <Link href="/dashboard/informasi" scroll={false} className={btn.secondary}>Batal</Link>
        <SubmitButton pending={pending}>Simpan</SubmitButton>
      </div>
    </form>
  );
}