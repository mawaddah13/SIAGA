"use client";
import Link from "next/link";
import { useState } from "react";
import { useServerForm, SubmitButton, ActionToast } from "../client";
import { Field, inputCls, btn, cx } from "../ui";
import { PERINGATAN_CLS } from "@/lib/constants";
import Select from "@/components/Select";

export default function PeringatanForm({ action, refs, initial = null, user, defaultTerbit }) {
  const { state, pending, onSubmit, errors } = useServerForm(action);
  const isPetugas = user.role === "petugas";
  const [tingkat, setTingkat] = useState(initial?.tingkat_kode ?? "waspada");
  const [wilayah, setWilayah] = useState(
    new Set((initial?.wilayah_ids ?? (isPetugas ? [user.kabupaten_id] : [])).map(String))
  );
  const kabupatenOptions = isPetugas ? refs.kabupaten.filter((k) => k.id === user.kabupaten_id) : refs.kabupaten;

  const toggle = (id) =>
    setWilayah((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const err = (n) => errors[n];
  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <ActionToast state={state} />
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="glass rounded-2xl p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Judul peringatan" name="judul" required error={err("judul")} className="sm:col-span-2">
            <input id="judul" name="judul" defaultValue={initial?.judul} className={inputCls} aria-invalid={err("judul") ? "true" : undefined} />
          </Field>
          <Field label="Jenis bencana" name="kategori" required error={err("kategori")}>
            <Select id="kategori" name="kategori" defaultValue={initial?.kategori_kode ?? "banjir"} className={inputCls}>
              <option value="banjir">Banjir</option>
              <option value="longsor">Tanah longsor</option>
            </Select>
          </Field>
          <Field label="Tingkat peringatan" name="tingkat" required error={err("tingkat")} hint="Tingkat kewaspadaan, bukan tingkat risiko.">
            <div className="grid grid-cols-3 gap-2">
              {refs.peringatan.map((t) => (
                <label
                  key={t.kode}
                  title={t.keterangan}
                  className={cx(
                    "cursor-pointer rounded-lg border px-2 py-2.5 text-center text-xs font-semibold uppercase tracking-wider ring-1 ring-inset transition",
                    tingkat === t.kode ? PERINGATAN_CLS[t.kode] : "border-line text-muted ring-transparent hover:border-white/25"
                  )}
                >
                  <input type="radio" name="tingkat" value={t.kode} checked={tingkat === t.kode} onChange={() => setTingkat(t.kode)} className="sr-only" />
                  {t.nama}
                </label>
              ))}
            </div>
          </Field>
          <Field label="Waktu penerbitan (WITA)" name="waktu_terbit" required error={err("waktu_terbit")}>
            <input id="waktu_terbit" type="datetime-local" name="waktu_terbit" defaultValue={defaultTerbit} className={inputCls} />
          </Field>
          <Field label="Berlaku sampai (WITA)" name="berlaku_sampai" error={err("berlaku_sampai")} hint="Kosongkan jika berlaku sampai diakhiri manual.">
            <input id="berlaku_sampai" type="datetime-local" name="berlaku_sampai" defaultValue={initial?.berlaku_sampai_input ?? ""} className={inputCls} aria-invalid={err("berlaku_sampai") ? "true" : undefined} />
          </Field>
          <Field label="Deskripsi kondisi" name="deskripsi" required error={err("deskripsi")} className="sm:col-span-2">
            <textarea id="deskripsi" name="deskripsi" rows={3} defaultValue={initial?.deskripsi} className={inputCls} />
          </Field>
          <Field label="Arahan kewaspadaan / tindakan yang disarankan" name="arahan" required error={err("arahan")} className="sm:col-span-2">
            <textarea id="arahan" name="arahan" rows={3} defaultValue={initial?.arahan} className={inputCls} />
          </Field>
        </div>
      </div>

      <div className="glass rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg">Wilayah berpotensi terdampak <span className="text-accent">*</span></h2>
            <p className="text-xs text-muted">{wilayah.size} kabupaten/kota dipilih</p>
          </div>
          {!isPetugas && (
            <button type="button" className={btn.small} onClick={() => setWilayah(wilayah.size ? new Set() : new Set(refs.kabupaten.map((k) => String(k.id))))}>
              {wilayah.size ? "Kosongkan" : "Pilih semua"}
            </button>
          )}
        </div>
        {err("wilayah") && <p className="animate-fade-in mb-3 text-xs text-red-300">{err("wilayah")}</p>}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {kabupatenOptions.map((k) => {
            const checked = wilayah.has(String(k.id));
            return (
              <label key={k.id} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition", checked ? "border-accent/50 bg-accent/10" : "border-line hover:border-white/25")}>
                <input type="checkbox" name="wilayah" value={k.id} checked={checked} onChange={() => toggle(String(k.id))} className="accent-aurora" />
                {k.nama}
              </label>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link href="/dashboard/peringatan" className={btn.secondary}>Batal</Link>
        <SubmitButton pending={pending}>{initial ? "Simpan perubahan" : "Terbitkan peringatan"}</SubmitButton>
      </div>
    </form>
  );
}
