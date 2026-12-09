"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

// Posisi awal sebelum muncul, sesuai nilai data-reveal
const AWAL = {
  "": { translate: "0 36px" },
  left: { translate: "-48px 0" },
  right: { translate: "48px 0" },
  zoom: { scale: "0.92" },
  fade: {},
};

// Elemen yang sudah dimunculkan (disimpan di memori, bukan di DOM)
const sudah = new WeakSet();

function munculkan(el, langsung = false) {
  if (sudah.has(el)) return;
  sudah.add(el);
  if (langsung) {
    el.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 0, fill: "forwards" });
    return;
  }
  const jeda = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
  const awal = AWAL[el.getAttribute("data-reveal")] ?? AWAL[""];

  // Opacity ditahan di 1 setelah selesai (CSS menyembunyikannya sebelum muncul)
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: jeda, easing: EASING, fill: "forwards" });
  // Gerak dan blur hanya selama animasi, setelah itu dilepas agar efek hover tetap jalan
  el.animate(
    [
      { ...awal, filter: "blur(6px)" },
      { translate: "0 0", scale: "1", filter: "blur(0)" },
    ],
    { duration: 1100, delay: jeda, easing: EASING, fill: "backwards" }
  );
}

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    // Pengguna yang memilih "kurangi gerakan" sudah ditangani CSS (konten langsung tampil)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal]").forEach((el) => munculkan(el, true));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.unobserve(entry.target);
            munculkan(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: "0px 0px -10% 0px" }
    );

    const scan = () =>
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        if (!sudah.has(el)) io.observe(el);
      });
    scan();

    // Konten baru (pindah halaman, data dimuat) ikut dipantau
    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}