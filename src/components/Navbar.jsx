"use client";
// Navbar kaca untuk halaman publik (guest & masyarakat).
// - Selalu menempel di atas (sticky), mengecil sedikit saat halaman di-scroll.
// - Garis bawah bergeser mengikuti menu yang di-hover, lalu kembali ke menu aktif.
// - Di ponsel & tablet: hanya logo, lonceng notifikasi, dan tombol hamburger.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { FiChevronDown, FiGrid, FiUser, FiLogOut, FiBell, FiArrowRight, FiLogIn, FiUserPlus } from "react-icons/fi";
import NotificationBell from "./NotificationBell";
import { btn, cx } from "./ui";
import { ROLE_LABEL } from "@/lib/constants";
import { logout } from "@/actions/auth";

const LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/peta", label: "Peta" },
  { href: "/kejadian", label: "Kejadian" },
  { href: "/peringatan", label: "Peringatan" },
  { href: "/risiko", label: "Risiko" },
  { href: "/statistik", label: "Statistik" },
];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Ikon hamburger tiga garis yang berubah menjadi X
export function Hamburger({ open }) {
  return (
    <span className="relative block h-4 w-5" aria-hidden>
      <span className={cx("absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300", open && "top-[7px] rotate-45")} />
      <span className={cx("absolute left-0 top-[7px] h-0.5 w-5 rounded-full bg-current transition-all duration-300", open && "scale-x-0 opacity-0")} />
      <span className={cx("absolute left-0 top-[14px] h-0.5 w-5 rounded-full bg-current transition-all duration-300", open && "top-[7px] -rotate-45")} />
    </span>
  );
}

export default function Navbar({ user, unread = 0 }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bar, setBar] = useState({ left: 0, width: 0, show: false });
  const itemRefs = useRef({});

  const isActive = useCallback((href) => (href === "/" ? pathname === "/" : pathname.startsWith(href)), [pathname]);
  const activeHref = LINKS.find((l) => isActive(l.href))?.href;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tutup menu ponsel saat pindah halaman / tekan Esc
  useEffect(() => {
    const t = setTimeout(() => setOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  const moveTo = useCallback((href) => {
    const el = href && itemRefs.current[href];
    if (!el) return setBar((b) => ({ ...b, show: false }));
    const pad = 14; // garis sedikit lebih pendek dari teks menu
    setBar({ left: el.offsetLeft + pad, width: el.offsetWidth - pad * 2, show: true });
  }, []);

  useIsoLayoutEffect(() => {
    moveTo(activeHref);
  }, [activeHref, moveTo]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 print:hidden">
      <nav
        className={cx(
          "glass-strong mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl pl-4 pr-2.5 transition-all duration-500",
          scrolled ? "h-14 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.9)]" : "h-16"
        )}
      >
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative">
            <span className="absolute inset-0 rounded-full bg-aurora/40 opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100" />
            <Image src="/logo.png" alt="Logo SIAGA" width={32} height={32} className="relative h-8 w-8 object-contain" priority />
          </span>
          <span className="leading-none">
            <span className="block font-display text-lg font-semibold tracking-wide">SIAGA</span>
            <span className="hidden text-[10px] text-muted xl:block">Bencana Sulawesi Selatan</span>
          </span>
        </Link>

        {/* Menu desktop dengan garis bawah bergerak */}
        <ul className="relative hidden h-full items-center lg:flex" onMouseLeave={() => moveTo(activeHref)}>
          {LINKS.map((l) => (
            <li
              key={l.href}
              ref={(el) => {
                itemRefs.current[l.href] = el;
              }}
              onMouseEnter={() => moveTo(l.href)}
            >
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cx(
                  "block px-[14px] py-2 text-sm transition-colors duration-300",
                  isActive(l.href) ? "text-ink" : "text-ink/60 hover:text-ink"
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <span
            aria-hidden
            className={cx(
              "pointer-events-none absolute bottom-[10px] h-[2px] rounded-full bg-gradient-to-r from-aurora to-aurora-2 shadow-[0_0_12px_var(--color-aurora)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              bar.show ? "opacity-100" : "opacity-0"
            )}
            style={{ left: bar.left, width: bar.width }}
          />
        </ul>

        <div className="flex items-center gap-2">
          {user && <NotificationBell initialUnread={unread} allHref={user.role === "masyarakat" ? "/notifikasi" : "/dashboard/notifikasi"} />}
          {user ? (
            <div className="hidden lg:block">
              <UserMenu user={user} />
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 lg:flex">
              <Link href="/login" className={btn.ghost}>Masuk</Link>
              <Link href="/daftar" className={cx(btn.primary, "px-4 py-2")}>
                Daftar <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
              </Link>
            </div>
          )}
          <button
            type="button"
            className={cx(btn.icon, "lg:hidden")}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            <Hamburger open={open} />
          </button>
        </div>
      </nav>

      {/* Menu hamburger (ponsel & tablet) */}
      <div
        className={cx(
          "mx-auto mt-2 grid max-w-6xl transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
          open ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
        )}
        inert={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="glass-menu rounded-2xl p-2">
            {user && (
              <div className="mb-1 flex items-center gap-3 border-b border-white/10 px-3 pb-3 pt-2">
                <Avatar nama={user.nama} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{user.nama}</p>
                  <p className="truncate text-xs text-muted">{ROLE_LABEL[user.role]} · {user.email}</p>
                </div>
              </div>
            )}
            <ul className="grid gap-0.5 sm:grid-cols-2">
              {LINKS.map((l, i) => (
                <li
                  key={l.href}
                  className={cx("transition-all duration-500", open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0")}
                  style={{ transitionDelay: open ? `${60 + i * 35}ms` : "0ms" }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={cx(
                      "relative flex items-center rounded-xl px-4 py-3 text-sm transition",
                      isActive(l.href) ? "bg-white/[0.08] text-ink" : "text-ink/70 hover:bg-white/[0.05] hover:text-ink"
                    )}
                  >
                    {isActive(l.href) && <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-aurora" />}
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-1 border-t border-white/10 p-2 pt-3">
              {user ? (
                <div className="grid gap-1.5 sm:grid-cols-3">
                  {user.role !== "masyarakat" ? (
                    <Link href="/dashboard" onClick={() => setOpen(false)} className={btn.secondary}><FiGrid className="h-4 w-4" /> Dashboard</Link>
                  ) : (
                    <Link href="/notifikasi" onClick={() => setOpen(false)} className={btn.secondary}><FiBell className="h-4 w-4" /> Notifikasi</Link>
                  )}
                  <Link href="/akun" onClick={() => setOpen(false)} className={btn.secondary}><FiUser className="h-4 w-4" /> Akun</Link>
                  <form action={logout}>
                    <button className={cx(btn.danger, "w-full")}><FiLogOut className="h-4 w-4" /> Keluar</button>
                  </form>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setOpen(false)} className={btn.secondary}><FiLogIn className="h-4 w-4" /> Masuk</Link>
                  <Link href="/daftar" onClick={() => setOpen(false)} className={btn.primary}><FiUserPlus className="h-4 w-4" /> Daftar</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const staff = user.role !== "masyarakat";
  const item = "flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.07]";
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1 pl-1 pr-2.5 text-sm transition-all duration-300 hover:border-aurora/40 hover:bg-white/[0.1]"
        aria-expanded={open}
      >
        <Avatar nama={user.nama} />
        <span className="max-w-28 truncate">{user.nama.split(" ")[0]}</span>
        <FiChevronDown className={cx("h-4 w-4 text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>
      {open && (
        <div className="animate-dropdown glass-menu absolute right-0 z-50 mt-3 w-64 origin-top-right overflow-hidden rounded-2xl">
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
            <Avatar nama={user.nama} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.nama}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              <p className="mt-0.5 text-[11px] font-medium text-aurora">{ROLE_LABEL[user.role]}</p>
            </div>
          </div>
          <div className="p-1.5 text-sm">
            {staff && (
              <Link href="/dashboard" onClick={() => setOpen(false)} className={item}>
                <FiGrid className="h-4 w-4 text-muted" /> Dashboard
              </Link>
            )}
            {!staff && (
              <Link href="/notifikasi" onClick={() => setOpen(false)} className={item}>
                <FiBell className="h-4 w-4 text-muted" /> Notifikasi
              </Link>
            )}
            <Link href="/akun" onClick={() => setOpen(false)} className={item}>
              <FiUser className="h-4 w-4 text-muted" /> {staff ? "Profil akun" : "Akun & wilayah pantauan"}
            </Link>
            <form action={logout}>
              <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-red-300 transition hover:bg-red-500/10">
                <FiLogOut className="h-4 w-4" /> Keluar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function Avatar({ nama = "?", size = "md" }) {
  return (
    <span
      className={cx(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-aurora to-aurora-2 font-display font-semibold text-navy shadow-[0_0_16px_-4px_var(--color-aurora)]",
        size === "lg" ? "h-10 w-10 text-base" : "h-8 w-8 text-sm"
      )}
    >
      {nama.trim().charAt(0).toUpperCase()}
    </span>
  );
}
