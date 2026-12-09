"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FiX } from "react-icons/fi";
import { Portal } from "./client";
import { cx } from "./ui";

export default function ModalForm({ judul, keterangan, tutupHref, lebar = "max-w-3xl", children }) {
  const router = useRouter();
  const tutup = useCallback(() => router.replace(tutupHref, { scroll: false }), [router, tutupHref]);

  useEffect(() => {
    const onKey = (e) => {
      // Esc di dalam dropdown cukup menutup dropdown-nya saja
      if (e.key === "Escape" && !e.defaultPrevented) tutup();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [tutup]);

  return (
    <Portal>
      <div
        className="animate-fade-in fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        onClick={(e) => e.target === e.currentTarget && tutup()}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={judul}
          className={cx(
            "animate-modal-in glass-strong flex max-h-[92dvh] w-full flex-col rounded-t-3xl sm:rounded-3xl",
            lebar
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-semibold">{judul}</h2>
              {keterangan && <p className="mt-0.5 text-xs text-muted">{keterangan}</p>}
            </div>
            <button
              type="button"
              onClick={tutup}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-muted transition hover:bg-white/[0.12] hover:text-ink"
              aria-label="Tutup"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>
          <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        </div>
      </div>
    </Portal>
  );
}