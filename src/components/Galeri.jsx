"use client";
// Foto dokumentasi. Foto tampil di bawah catatannya masing-masing, bisa disembunyikan,
// dan diklik untuk dilihat besar. Tampilan besar ditutup lewat tombol X, Esc, atau klik area kosong.
import { useCallback, useEffect, useRef, useState } from "react";
import { FiX, FiChevronLeft, FiChevronRight, FiClock, FiUser, FiTrash2, FiEdit2, FiCamera, FiImage, FiPlus, FiEyeOff } from "react-icons/fi";
import { Portal, ConfirmSubmit, useServerForm, SubmitButton, ActionToast } from "./client";
import { Locked } from "./Kontrol";
import { FotoInput } from "./forms/FotoInput";
import { btn, cx, Field, inputCls } from "./ui";
import { ROLE_LABEL, TAHAP_DOKUMENTASI } from "@/lib/constants";
import { formatWaktu } from "@/lib/format";
import { hapusDokumentasi, ubahDokumentasi, tambahDokumentasi } from "@/actions/lapangan";

// Klik di dalam elemen ini tidak dianggap klik area kosong
const tahan = (e) => e.stopPropagation();

// Gambar yang tidak memunculkan ikon rusak atau teks alt bila file-nya hilang
export function Foto({ path, className, ...rest }) {
  const [rusak, setRusak] = useState(false);
  if (rusak) {
    return (
      <span onClick={rest.onClick} className={cx("flex flex-col items-center justify-center gap-1 bg-white/[0.04] text-muted", className)}>
        <FiImage className="h-5 w-5" />
        <span className="text-[11px]">File foto tidak ditemukan</span>
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/uploads/${path}`} alt="" onError={() => setRusak(true)} className={className} {...rest} />;
}

// Foto di bawah sebuah catatan. Tidak muncul sama sekali bila catatan tanpa foto.
export function LihatFoto({ items, kelola, kembali }) {
  const [buka, setBuka] = useState(null);
  const [sembunyi, setSembunyi] = useState(false);
  if (!items?.length) return null;

  return (
    <div className="mt-3">
      {sembunyi ? (
        <button
          type="button"
          onClick={() => setSembunyi(false)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-ink/80 transition hover:border-aurora/40 hover:bg-white/[0.08] hover:text-ink"
        >
          <FiCamera className="h-3.5 w-3.5 text-aurora" /> Lihat foto ({items.length})
        </button>
      ) : (
        <>
          <ul className="flex flex-wrap gap-2">
            {items.map((f, i) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => setBuka(i)}
                  className="group block h-24 w-32 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] transition hover:border-aurora/50"
                  aria-label={`Perbesar foto ${i + 1}`}
                >
                  <Foto path={f.file_path} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setSembunyi(true)}
            className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-ink"
          >
            <FiEyeOff className="h-3.5 w-3.5" /> Sembunyikan foto
          </button>
        </>
      )}
      {buka !== null && <Lightbox items={items} index={buka} setIndex={setBuka} kelola={kelola} kembali={kembali} />}
    </div>
  );
}

function Lightbox({ items, index, setIndex, kelola, kembali }) {
  const n = items.length;
  const aktif = Math.min(index, n - 1);
  const f = items[aktif];
  const [edit, setEdit] = useState(false);
  const tutup = useCallback(() => setIndex(null), [setIndex]);
  const geser = useCallback((d) => {
    setEdit(false);
    setIndex((i) => (i + d + n) % n);
  }, [n, setIndex]);

  // Geser kiri/kanan di ponsel. Setelah menggeser, klik yang menyusul tidak menutup tampilan.
  const awal = useRef(null);
  const baruGeser = useRef(false);

  useEffect(() => {
    if (n === 0) tutup();
  }, [n, tutup]);

  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key === "Escape") tutup();
      if (e.key === "ArrowRight") geser(1);
      if (e.key === "ArrowLeft") geser(-1);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [tutup, geser]);

  if (!f) return null;
  return (
    <Portal>
      <div
        className="animate-fade-in fixed inset-0 z-[85] flex cursor-zoom-out flex-col bg-[#020a0f]/92 backdrop-blur-xl"
        role="dialog"
        aria-modal="true"
        aria-label="Foto dokumentasi"
        onClick={() => {
          if (baruGeser.current) {
            baruGeser.current = false;
            return;
          }
          tutup();
        }}
        onPointerDown={(e) => (awal.current = e.clientX)}
        onPointerUp={(e) => {
          if (awal.current === null) return;
          const dx = e.clientX - awal.current;
          awal.current = null;
          if (n > 1 && Math.abs(dx) > 60) {
            baruGeser.current = true;
            geser(dx < 0 ? 1 : -1);
          }
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            tutup();
          }}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-ink transition hover:bg-white/20 sm:right-5 sm:top-5"
          aria-label="Tutup foto"
        >
          <FiX className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 py-4 pl-4 pr-20 sm:pl-6 sm:pr-24">
          <p className="text-sm text-muted">
            Foto {aktif + 1} dari {n}
            {TAHAP_DOKUMENTASI[f.tahap] ? ` · ${TAHAP_DOKUMENTASI[f.tahap].label}` : ""}
          </p>
          {kelola && (
            <div onClick={tahan} className="ml-auto flex cursor-default items-center gap-2">
              {kelola.boleh ? (
                <>
                  <button type="button" onClick={() => setEdit((x) => !x)} className={btn.small}>
                    <FiEdit2 className="h-3.5 w-3.5" /> Keterangan
                  </button>
                  <ConfirmSubmit
                    action={hapusDokumentasi}
                    fields={{ id: f.id, kembali: kembali ?? "" }}
                    title="Hapus foto ini?"
                    message="File foto ikut dihapus dari folder uploads dan tidak bisa dikembalikan."
                    confirmText="Hapus foto"
                    className={cx(btn.small, "border-red-400/30 text-red-200 hover:bg-red-900/40")}
                  >
                    <FiTrash2 className="h-3.5 w-3.5" /> Hapus
                  </ConfirmSubmit>
                </>
              ) : (
                <Locked reason={kelola.alasan}>
                  <FiEdit2 className="h-3.5 w-3.5" /> Ubah foto
                </Locked>
              )}
            </div>
          )}
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20">
          <Foto
            key={f.id}
            path={f.file_path}
            draggable={false}
            onClick={tahan}
            className="animate-modal-in max-h-full max-w-full cursor-default rounded-2xl object-contain shadow-2xl"
          />
          {n > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  geser(-1);
                }}
                className={cx(btn.icon, "absolute left-4 top-1/2 hidden -translate-y-1/2 sm:inline-flex")}
                aria-label="Foto sebelumnya"
              >
                <FiChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  geser(1);
                }}
                className={cx(btn.icon, "absolute right-4 top-1/2 hidden -translate-y-1/2 sm:inline-flex")}
                aria-label="Foto berikutnya"
              >
                <FiChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="px-4 pb-5 pt-4 sm:px-6">
          <div onClick={tahan} className="mx-auto w-fit max-w-3xl cursor-default text-center">
            {edit ? (
              <EditKeterangan key={f.id} foto={f} selesai={() => setEdit(false)} />
            ) : (
              f.keterangan && <p className="text-sm leading-relaxed sm:text-base">{f.keterangan}</p>
            )}
            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="flex items-center gap-1.5"><FiClock className="h-3.5 w-3.5" /> {formatWaktu(f.waktu_foto)}</span>
              {f.pengunggah_nama && (
                <span className="flex items-center gap-1.5">
                  <FiUser className="h-3.5 w-3.5" /> {f.pengunggah_nama} ({ROLE_LABEL[f.pengunggah_role] ?? "Petugas"})
                </span>
              )}
            </p>
            {n > 1 && (
              <div className="mt-4 flex justify-center gap-2 overflow-x-auto pb-1">
                {items.map((x, i) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => {
                      setEdit(false);
                      setIndex(i);
                    }}
                    className={cx(
                      "h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition",
                      i === aktif ? "border-aurora" : "border-white/10 opacity-60 hover:opacity-100"
                    )}
                    aria-label={`Foto ${i + 1}`}
                  >
                    <Foto path={x.file_path} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Portal>
  );
}

function EditKeterangan({ foto, selesai }) {
  const { state, pending, onSubmit, errors } = useServerForm(ubahDokumentasi);
  useEffect(() => {
    if (state.ok) selesai();
  }, [state, selesai]);
  return (
    <form onSubmit={onSubmit} className="flex w-[min(42rem,90vw)] flex-col gap-2 text-left sm:flex-row sm:items-start" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="id" value={foto.id} />
      <div className="flex-1">
        <textarea
          name="keterangan"
          rows={2}
          maxLength={300}
          defaultValue={foto.keterangan ?? ""}
          placeholder="Keterangan foto (boleh dikosongkan)"
          className={inputCls}
          autoFocus
        />
        {errors.keterangan && <p className="mt-1 text-xs text-red-300">{errors.keterangan}</p>}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={selesai} className={btn.secondary}>Batal</button>
        <SubmitButton pending={pending}>Simpan</SubmitButton>
      </div>
    </form>
  );
}

// Halaman ubah kejadian: semua foto bisa dilihat, diberi keterangan, dihapus, atau ditambah
export function KelolaFoto({ kejadianId, items }) {
  const [buka, setBuka] = useState(null);
  const [tambah, setTambah] = useState(false);
  const kembali = `/dashboard/kejadian/${kejadianId}/edit`;
  const kelola = { boleh: true };

  return (
    <section id="foto" className="glass scroll-mt-24 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Foto kejadian</h2>
          <p className="mt-0.5 text-xs text-muted">
            {items.length ? `${items.length} foto. Klik foto untuk melihat atau mengubah keterangannya.` : "Belum ada foto. Menambah foto tidak wajib."}{" "}
            Perubahan foto langsung tersimpan.
          </p>
        </div>
        <button type="button" onClick={() => setTambah((x) => !x)} className={tambah ? btn.secondary : btn.primary}>
          {tambah ? <><FiX className="h-4 w-4" /> Tutup</> : <><FiPlus className="h-4 w-4" /> Tambah foto</>}
        </button>
      </div>

      {tambah && <TambahFoto kejadianId={kejadianId} />}

      {items.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((f, i) => (
            <li key={f.id} className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0a1c24]">
              <button type="button" onClick={() => setBuka(i)} className="block w-full text-left">
                <Foto path={f.file_path} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="block truncate px-3 py-2 text-xs text-muted">{f.keterangan || formatWaktu(f.waktu_foto)}</span>
              </button>
              <div className="absolute right-2 top-2">
                <ConfirmSubmit
                  action={hapusDokumentasi}
                  fields={{ id: f.id, kembali }}
                  title="Hapus foto ini?"
                  message="File foto ikut dihapus dari folder uploads dan tidak bisa dikembalikan."
                  confirmText="Hapus foto"
                  className={cx(btn.icon, "h-8 w-8 border-red-400/30 bg-red-950/70 text-red-200 hover:bg-red-900/80")}
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                  <span className="sr-only">Hapus foto</span>
                </ConfirmSubmit>
              </div>
            </li>
          ))}
        </ul>
      )}

      {buka !== null && <Lightbox items={items} index={buka} setIndex={setBuka} kelola={kelola} kembali={kembali} />}
    </section>
  );
}

// Form tetap terbuka setelah berhasil (dikosongkan lewat key) supaya pesan suksesnya terlihat
function TambahFoto({ kejadianId }) {
  const { state, pending, onSubmit, errors } = useServerForm(tambahDokumentasi);
  return (
    <form key={state.resetKey ?? "awal"} onSubmit={onSubmit} className="mt-5 space-y-4 rounded-2xl glass-soft p-4" noValidate>
      <ActionToast state={state} />
      <input type="hidden" name="kejadian_id" value={kejadianId} />
      <FotoInput error={errors.foto} wajib />
      <Field label="Keterangan (opsional)" name="keterangan" error={errors.keterangan}>
        <input id="keterangan" name="keterangan" maxLength={300} className={inputCls} placeholder="Mis. kondisi jalan poros setelah pembersihan" />
      </Field>
      <SubmitButton pending={pending} pendingText="Mengunggah...">
        <FiCamera className="h-4 w-4" /> Simpan foto
      </SubmitButton>
    </form>
  );
}
