"use client";
// Lonceng notifikasi: menampilkan jumlah belum dibaca dan 6 notifikasi terbaru.
// Data diperbarui otomatis setiap 60 detik dari /api/notifikasi.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiBell, FiCheck } from "react-icons/fi";
import { cx } from "./ui";
import { formatRelatif } from "@/lib/format";
import { bukaNotifikasi, tandaiSemuaDibaca } from "@/actions/akun";

export default function NotificationBell({ initialUnread = 0, allHref = "/notifikasi", align = "right" }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(initialUnread);
  const [items, setItems] = useState(null);
  const [ring, setRing] = useState(false);
  const boxRef = useRef(null);
  const lastUnread = useRef(initialUnread);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifikasi", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items);
      setUnread(data.unread);
      if (data.unread > lastUnread.current) {
        setRing(true); // animasi lonceng saat ada notifikasi baru
        setTimeout(() => setRing(false), 1200);
      }
      lastUnread.current = data.unread;
    } catch {
      /* jaringan bermasalah: coba lagi pada interval berikutnya */
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 60000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  // Tutup saat klik di luar
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) load();
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-ink/80 transition-all duration-300 hover:border-aurora/40 hover:bg-white/[0.1] hover:text-ink"
        aria-label={`Notifikasi (${unread} belum dibaca)`}
        aria-expanded={open}
      >
        <FiBell className={cx("h-5 w-5", ring && "animate-bell")} />
        {unread > 0 && (
          <span key={unread} className="animate-pop-in absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white shadow-[0_0_12px_rgb(240_61_22/0.7)] ring-2 ring-navy">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          className={cx(
            "animate-dropdown glass-menu absolute z-50 mt-3 w-[min(370px,calc(100vw-2rem))] overflow-hidden rounded-2xl",
            align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-display text-base font-semibold">Notifikasi</p>
            {unread > 0 && (
              <form action={tandaiSemuaDibaca} onSubmit={() => setTimeout(load, 400)}>
                <button className="flex items-center gap-1 text-xs text-muted hover:text-ink">
                  <FiCheck className="h-3.5 w-3.5" /> Tandai semua dibaca
                </button>
              </form>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items === null ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">Belum ada notifikasi.</p>
            ) : (
              <ul className="divide-y divide-line">
                {items.map((n) => (
                  <li key={n.id}>
                    <form action={bukaNotifikasi}>
                      <input type="hidden" name="id" value={n.id} />
                      <button className="flex w-full gap-3 px-4 py-3 text-left transition hover:bg-white/[0.06]">
                        <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.is_read ? "bg-transparent" : "bg-aurora shadow-[0_0_8px_var(--color-aurora)]")} />
                        <span className="min-w-0">
                          <span className={cx("block text-sm", !n.is_read && "font-semibold")}>{n.judul}</span>
                          <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{n.pesan}</span>
                          <span className="mt-1 block text-[11px] text-muted/70">{formatRelatif(n.created_at)}</span>
                        </span>
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link href={allHref} onClick={() => setOpen(false)} className="block border-t border-line px-4 py-3 text-center text-xs font-medium text-aurora transition hover:bg-white/[0.06] hover:text-ink">
            Lihat semua notifikasi
          </Link>
        </div>
      )}
    </div>
  );
}
