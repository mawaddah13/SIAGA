"use client";
// Panel "Perbarui kejadian" di dashboard: perkembangan, penanganan, dan data dampak.
import { useState } from "react";
import { FiActivity, FiTool, FiUsers, FiCamera, FiLock } from "react-icons/fi";
import { FotoInput } from "./FotoInput";
import Select from "../Select";
import PerkembanganForm from "./PerkembanganForm";
import { useServerForm, SubmitButton, ActionToast } from "../client";
import { Field, inputCls, btn, cx } from "../ui";
import { tambahPenanganan, simpanDampak } from "@/actions/lapangan";
import { JENIS_PENANGANAN } from "@/lib/constants";


// Waktu sekarang dalam format input datetime-local (WITA)
function sekarangWita() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 16);
}

// Catat penanganan (boleh sekaligus melampirkan foto)
export function PenangananForm({ kejadian }) {
  const { state, pending, onSubmit, errors } = useServerForm(tambahPenanganan);
  const kab = (kejadian.kabupaten_nama ?? "").replace("Kabupaten ", "Kab. ");
  return (
    <form key={state.resetKey ?? "awal"} onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="kejadian_id" value={kejadian.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Jenis penanganan" name="jenis" required error={errors.jenis}>
          <Select id="jenis" name="jenis" defaultValue="kaji_cepat">
            {Object.entries(JENIS_PENANGANAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <Field label="Waktu dilakukan" name="waktu" required error={errors.waktu}>
          <input id="waktu" name="waktu" type="datetime-local" defaultValue={sekarangWita()} suppressHydrationWarning className={inputCls} />
        </Field>
      </div>
      <Field label="Uraian" name="uraian" required error={errors.uraian} hint="Apa yang dilakukan, berapa banyak, dan di mana. Mis. “Evakuasi 45 warga lansia dan balita ke Masjid Nurul Huda”.">
        <textarea id="uraian" name="uraian" rows={3} maxLength={2000} className={inputCls} aria-invalid={errors.uraian ? "true" : undefined} />
      </Field>
      <Field label="Pelaksana" name="pelaksana" required error={errors.pelaksana} hint="Instansi atau tim yang terlibat.">
        <input id="pelaksana" name="pelaksana" list="daftar-pelaksana" defaultValue={`TRC BPBD ${kab}`} className={inputCls} />
        <datalist id="daftar-pelaksana">
          {[`TRC BPBD ${kab}`, `BPBD ${kab}, Basarnas, TNI/Polri`, `Dinas Sosial ${kab}, Tagana`, `Dinas Kesehatan ${kab}`, `Dinas PUPR ${kab}`, "BPBD Provinsi Sulawesi Selatan", "Relawan dan warga setempat"].map((x) => (
            <option key={x} value={x} />
          ))}
        </datalist>
      </Field>
      <details className="group rounded-2xl glass-soft p-4">
        <summary className="cursor-pointer list-none text-sm font-medium text-ink/85 marker:hidden">
          <span className="flex items-center justify-between">Lampirkan foto (opsional) <FiCamera className="h-4 w-4 text-muted" /></span>
        </summary>
        <div className="mt-4">
          <FotoInput error={errors.foto} label="Foto penanganan" />
        </div>
      </details>
      <SubmitButton pending={pending} className={cx(btn.primary, "w-full py-3")}>
        <FiTool className="h-4 w-4" /> Simpan penanganan
      </SubmitButton>
    </form>
  );
}

// Data dampak
const ANGKA = [
  ["terdampak_kk", "Terdampak (KK)"],
  ["terdampak_jiwa", "Terdampak (jiwa)"],
  ["mengungsi_jiwa", "Mengungsi (jiwa)"],
  ["luka", "Luka-luka"],
  ["meninggal", "Meninggal"],
  ["hilang", "Hilang"],
  ["rumah_terendam", "Rumah terendam"],
  ["rumah_rusak_ringan", "Rusak ringan"],
  ["rumah_rusak_sedang", "Rusak sedang"],
  ["rumah_rusak_berat", "Rusak berat"],
];

export function DampakForm({ kejadian, dampak }) {
  const { state, pending, onSubmit, errors } = useServerForm(simpanDampak);
  const d = dampak ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="kejadian_id" value={kejadian.id} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ANGKA.map(([key, label]) => (
          <Field key={key} label={label} name={key} error={errors[key]}>
            <input id={key} name={key} type="number" inputMode="numeric" min={0} step={1} defaultValue={d[key] ?? 0} className={inputCls} aria-invalid={errors[key] ? "true" : undefined} />
          </Field>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Lokasi posko pengungsian" name="posko_pengungsian" error={errors.posko_pengungsian}>
          <input id="posko_pengungsian" name="posko_pengungsian" defaultValue={d.posko_pengungsian ?? ""} maxLength={200} className={inputCls} placeholder="Mis. Masjid Nurul Huda" />
        </Field>
        <Field label="Fasilitas umum terdampak" name="fasilitas_umum" error={errors.fasilitas_umum}>
          <input id="fasilitas_umum" name="fasilitas_umum" defaultValue={d.fasilitas_umum ?? ""} maxLength={500} className={inputCls} placeholder="Mis. 1 SD dan 1 puskesmas pembantu terendam" />
        </Field>
        <Field label="Kebutuhan mendesak" name="kebutuhan_mendesak" error={errors.kebutuhan_mendesak}>
          <input id="kebutuhan_mendesak" name="kebutuhan_mendesak" defaultValue={d.kebutuhan_mendesak ?? ""} maxLength={500} className={inputCls} placeholder="Mis. selimut, air bersih, popok bayi" />
        </Field>
      </div>
      <SubmitButton pending={pending} className={cx(btn.primary, "w-full py-3")}>
        <FiUsers className="h-4 w-4" /> Simpan data dampak
      </SubmitButton>
    </form>
  );
}

// Panel bertab untuk mengelola laporan lapangan
// izin: { boleh, alasan }
const TABS = [
  ["perkembangan", "Catat perkembangan", FiActivity],
  ["penanganan", "Penanganan", FiTool],
  ["dampak", "Data dampak", FiUsers],
];

export function KelolaLapangan({ kejadian, risikoList, dampak, izin }) {
  const [tab, setTab] = useState("perkembangan");
  return (
    <div className="glass rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 pt-5">
        <div className="pb-4">
          <h2 className="font-display text-xl font-semibold">Perbarui kejadian</h2>
          <p className="mt-0.5 text-xs text-muted">Tersimpan di riwayat dan dikirim ke warga yang memantau wilayah ini.</p>
        </div>
        <div role="tablist" className="-mb-px flex w-full gap-1 overflow-x-auto sm:w-auto">
          {TABS.map(([k, label, Icon]) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={cx(
                "flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-sm transition",
                tab === k ? "border-aurora text-ink" : "border-transparent text-muted hover:text-ink"
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </div>
      <div className="p-5">
        {!izin.boleh ? (
          <div className="flex items-start gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5 text-sm text-muted">
            <FiLock className="mt-0.5 h-4 w-4 shrink-0 text-warn-waspada" />
            <div>
              <p className="font-medium text-ink">Hanya dapat dilihat</p>
              <p className="mt-1">{izin.alasan}</p>
            </div>
          </div>
        ) : (
          <>
            {tab === "perkembangan" && <PerkembanganForm kejadian={kejadian} risikoList={risikoList} />}
            {tab === "penanganan" && <PenangananForm kejadian={kejadian} />}
            {tab === "dampak" && <DampakForm kejadian={kejadian} dampak={dampak} />}
          </>
        )}
      </div>
    </div>
  );
}
