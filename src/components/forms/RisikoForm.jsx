"use client";
import Link from "next/link";
import { useServerForm, SubmitButton, ActionToast } from "../client";
import { Field, inputCls, btn, RisikoBadge } from "../ui";
import { simpanRisikoWilayah } from "@/actions/risiko";
import Select from "@/components/Select";

// Dipakai di dalam pop up (ModalForm). batalHref: alamat saat menekan Batal.
export default function RisikoForm({ row, risikoList, saran, batalHref = "/dashboard/risiko" }) {
  const { state, pending, onSubmit, errors } = useServerForm(simpanRisikoWilayah);
  const saranNama = risikoList.find((r) => r.kode === saran)?.nama;
  const faktorSaran = `Terdapat ${row.jumlah_12_bulan} kejadian ${row.kategori_nama.toLowerCase()} dalam 12 bulan terakhir dan ${row.jumlah_berjalan} kejadian belum selesai pada data SIAGA.`;
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="kabupaten_id" value={row.kabupaten_id} />
      <input type="hidden" name="kategori" value={row.kategori_kode} />
      <p className="flex flex-wrap items-center gap-2 rounded-xl glass-soft px-3.5 py-2.5 text-xs text-muted">
        Saran sistem: <RisikoBadge kode={saran} nama={saranNama} prefix={false} />
        <span>dari data kejadian 12 bulan terakhir</span>
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Tingkat risiko" name="risiko" required error={errors.risiko}>
          <Select id="risiko" name="risiko" defaultValue={row.risiko_kode ?? saran} className={inputCls}>
            {risikoList.map((r) => <option key={r.kode} value={r.kode}>{r.nama}</option>)}
          </Select>
        </Field>
        <Field label="Deskripsi kondisi" name="deskripsi" required error={errors.deskripsi} className="sm:col-span-2">
          <input id="deskripsi" name="deskripsi" defaultValue={row.deskripsi ?? ""} className={inputCls} />
        </Field>
        <Field label="Faktor / alasan penentuan" name="faktor" required error={errors.faktor} className="sm:col-span-3" hint="Jelaskan dasar penilaian. Alasan ini ditampilkan kepada publik dan dicatat di riwayat.">
          <textarea id="faktor" name="faktor" rows={3} defaultValue={row.faktor ?? faktorSaran} className={inputCls} />
        </Field>
      </div>
      <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
        <Link href={batalHref} scroll={false} className={btn.secondary}>Batal</Link>
        <SubmitButton pending={pending}>Simpan</SubmitButton>
      </div>
    </form>
  );
}