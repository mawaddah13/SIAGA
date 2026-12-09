"use client";
// Catat perkembangan singkat, boleh dengan foto kondisi terbaru
import { useServerForm, SubmitButton, ActionToast } from "../client";
import { Field, inputCls, btn, cx } from "../ui";
import { updatePerkembangan } from "@/actions/kejadian";
import Select from "@/components/Select";
import { FotoInput } from "./FotoInput";
import { FiCamera } from "react-icons/fi";

export default function PerkembanganForm({ kejadian, risikoList }) {
  const { state, pending, onSubmit, errors } = useServerForm(updatePerkembangan);
  return (
    // key: formulir dikosongkan kembali setelah berhasil disimpan
    <form key={state.resetKey ?? "awal"} onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="id" value={kejadian.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Status" name="status" error={errors.status}>
          <Select id="status" name="status" defaultValue={kejadian.status} className={inputCls}>
            <option value="aktif">Aktif</option>
            <option value="penanganan">Dalam penanganan</option>
            <option value="selesai">Selesai</option>
          </Select>
        </Field>
        <Field label="Tingkat risiko" name="risiko" error={errors.risiko}>
          <Select id="risiko" name="risiko" defaultValue={kejadian.risiko_kode} className={inputCls}>
            {risikoList.map((r) => <option key={r.kode} value={r.kode}>{r.nama}</option>)}
          </Select>
        </Field>
      </div>
      <Field label="Wilayah terdampak" name="wilayah_terdampak" error={errors.wilayah_terdampak}>
        <textarea id="wilayah_terdampak" name="wilayah_terdampak" rows={2} defaultValue={kejadian.wilayah_terdampak ?? ""} className={inputCls} />
      </Field>
      <Field label="Kondisi terbaru" name="catatan" required error={errors.catatan} hint="Mis. air mulai surut, akses jalan sudah dibuka.">
        <textarea id="catatan" name="catatan" rows={3} className={inputCls} aria-invalid={errors.catatan ? "true" : undefined} />
      </Field>
      <details className="rounded-2xl glass-soft p-4" open={Boolean(errors.foto)}>
        <summary className="cursor-pointer list-none text-sm font-medium text-ink/85 marker:hidden">
          <span className="flex items-center justify-between">Tambah foto perkembangan (opsional) <FiCamera className="h-4 w-4 text-muted" /></span>
        </summary>
        <div className="mt-4">
          <FotoInput error={errors.foto} label="Foto kondisi terbaru" />
        </div>
      </details>
      <SubmitButton pending={pending} pendingText="Menyimpan..." className={cx(btn.primary, "w-full py-3")}>
        Catat perkembangan
      </SubmitButton>
    </form>
  );
}
