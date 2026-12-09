"use client";
// Komponen interaktif kecil yang dipakai di banyak halaman.
import { useActionState, useEffect, useId, useRef, useState, useSyncExternalStore, startTransition } from "react";
import { createPortal, useFormStatus } from "react-dom";
import { FiCheckCircle, FiAlertCircle, FiX, FiLoader, FiPrinter, FiAlertTriangle } from "react-icons/fi";
import { btn, cx } from "./ui";
import { FLASH } from "@/lib/constants";

/**
 * Menghubungkan formulir dengan Server Action.
 * Formulir dikirim lewat onSubmit (bukan prop action) agar isian tidak terhapus
 * ketika server mengembalikan pesan validasi.
 */
export function useServerForm(action, initialState = {}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const onSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };
  return { state: state ?? {}, pending, onSubmit, errors: state?.errors ?? {} };
}

export function SubmitButton({ children, pending, className = btn.primary, pendingText = "Menyimpan...", ...props }) {
  const status = useFormStatus();
  const busy = pending ?? status.pending;
  return (
    <button type="submit" disabled={busy} className={className} {...props}>
      {busy && <FiLoader className="h-4 w-4 animate-spin" />}
      {busy ? pendingText : children}
    </button>
  );
}

// Elemen melayang (toast, modal) dirender langsung di <body> lewat portal.
// Ini perlu karena panel kaca memakai backdrop-filter, yang membuat elemen position:fixed
// di dalamnya ikut terkurung di dalam panel.
const noop = () => () => {};
function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}
export function Portal({ children }) {
  const mounted = useMounted();
  return mounted ? createPortal(children, document.body) : null;
}

// Notifikasi kecil (toast) di pojok layar
export function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onClose?.(), 4500);
    return () => clearTimeout(t);
  }, [message, onClose]);
  if (!message) return null;
  const Icon = type === "error" ? FiAlertCircle : FiCheckCircle;
  return (
    <Portal>
    <div className="fixed inset-x-4 bottom-4 z-[100] flex justify-center sm:inset-x-auto sm:right-6 sm:justify-end print:hidden" role="status">
      <div
        className={cx(
          "animate-toast-in flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl",
          type === "error" ? "border-red-400/30 bg-red-950/70 text-red-100" : "border-aurora/30 bg-[#06261f]/80 text-emerald-50"
        )}
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="flex-1">{message}</p>
        <button type="button" onClick={onClose} className="opacity-70 transition hover:opacity-100" aria-label="Tutup">
          <FiX className="h-4 w-4" />
        </button>
      </div>
    </div>
    </Portal>
  );
}

// Toast setelah redirect (?pesan=kode)
export function FlashToast({ code }) {
  const [message, setMessage] = useState(FLASH[code] ?? null);
  useEffect(() => {
    // bersihkan ?pesan dari URL agar tidak muncul lagi saat halaman dimuat ulang
    if (!code) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("pesan");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, [code]);
  return <Toast message={message} onClose={() => setMessage(null)} />;
}

// Pesan hasil Server Action (berhasil/gagal) sebagai toast
export function ActionToast({ state }) {
  const [closedFor, setClosedFor] = useState(null);
  const visible = state?.message && closedFor !== state;
  return <Toast message={visible ? state.message : null} type={state?.type} onClose={() => setClosedFor(state)} />;
}

// Tombol yang meminta konfirmasi (modal) sebelum mengirim formulir
export function ConfirmSubmit({ action, fields = {}, title, message, confirmText = "Ya, lanjutkan", children, className = btn.danger, tone = "danger" }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef(null);
  const formId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <form ref={formRef} id={formId} action={action} className="inline">
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <Portal>
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="animate-fade-in absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="animate-modal-in glass-strong relative w-full max-w-md rounded-3xl p-6">
            <div className="flex items-start gap-4">
              <div className={cx("rounded-full p-2.5", tone === "danger" ? "bg-red-500/15 text-red-300" : "bg-accent/15 text-accent-hover")}>
                <FiAlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted">{message}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className={btn.secondary} onClick={() => setOpen(false)}>
                Batal
              </button>
              <SubmitButton form={formId} className={tone === "danger" ? btn.danger : btn.primary} pendingText="Memproses...">
                {confirmText}
              </SubmitButton>
            </div>
          </div>
        </div>
        </Portal>
      )}
    </form>
  );
}

// Angka yang naik bertahap saat pertama kali terlihat di layar.
// Server merender angka sebenarnya (tetap terbaca tanpa JavaScript); animasi dimulai saat elemen masuk layar.
export function CountUp({ value, duration = 1400 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce || target === 0 || !("IntersectionObserver" in window)) return;
    let frame;
    const run = () => {
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        setDisplay(Math.round(target * (1 - Math.pow(1 - p, 4))));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        io.disconnect();
        run();
      }
    }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target, duration]);
  return <span ref={ref} className="tabular-nums">{new Intl.NumberFormat("id-ID").format(display)}</span>;
}

export function PrintButton() {
  return (
    <button type="button" className={btn.secondary} onClick={() => window.print()}>
      <FiPrinter className="h-4 w-4" /> Cetak
    </button>
  );
}
