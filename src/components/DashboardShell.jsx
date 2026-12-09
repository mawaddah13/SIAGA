"use client";
// Kerangka dashboard admin/petugas: sidebar kaca yang bisa dibuka-tutup + bar atas.
// - Desktop: sidebar bisa diciutkan menjadi ikon saja (pilihan diingat lewat cookie).
// - Ponsel/tablet: sidebar menjadi laci (drawer) yang muncul dari kiri.
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  FiHome, FiAlertOctagon, FiMap, FiActivity, FiAlertTriangle, FiBell, FiBarChart2, FiUsers,
  FiLayers, FiTag, FiInfo, FiClock, FiX, FiLogOut, FiUser, FiGlobe, FiChevronsLeft, FiChevronRight, FiMapPin,
} from "react-icons/fi";
import NotificationBell from "./NotificationBell";
import { Avatar, Hamburger } from "./Navbar";
import { btn, cx } from "./ui";
import { ROLE_LABEL } from "@/lib/constants";
import { logout } from "@/actions/auth";

const MENU = [
  { href: "/dashboard", label: "Ringkasan", icon: FiHome, exact: true },
  { href: "/dashboard/kejadian", label: "Kejadian Bencana", icon: FiAlertOctagon },
  { href: "/dashboard/peta", label: "Peta Kejadian", icon: FiMap },
  { href: "/dashboard/risiko", label: "Tingkat Risiko", icon: FiActivity },
  { href: "/dashboard/peringatan", label: "Peringatan Dini", icon: FiAlertTriangle },
  { href: "/dashboard/notifikasi", label: "Notifikasi", icon: FiBell, badge: true },
  { href: "/dashboard/laporan", label: "Laporan & Statistik", icon: FiBarChart2 },
];

const ADMIN_MENU = [
  { href: "/dashboard/pengguna", label: "Pengguna", icon: FiUsers },
  { href: "/dashboard/wilayah", label: "Data Wilayah", icon: FiLayers },
  { href: "/dashboard/referensi", label: "Kategori & Tingkat", icon: FiTag },
  { href: "/dashboard/informasi", label: "Informasi Publik", icon: FiInfo },
  { href: "/dashboard/aktivitas", label: "Riwayat Perubahan", icon: FiClock },
];

export default function DashboardShell({ user, unread, initialCollapsed = false, children }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initialCollapsed); // desktop: ciut/lebar
  const [mobileOpen, setMobileOpen] = useState(false); // ponsel: laci terbuka/tertutup

  const active = (item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));
  const all = user.role === "admin" ? [...MENU, ...ADMIN_MENU] : MENU;
  const current = [...all].sort((a, b) => b.href.length - a.href.length).find((m) => pathname.startsWith(m.href));

  // Tutup laci ponsel saat pindah halaman
  useEffect(() => {
    const t = setTimeout(() => setMobileOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);

  // Tombol Esc menutup laci ponsel
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      document.cookie = `siaga_sidebar=${next ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`;
      return next;
    });
  };

  // Di ponsel label selalu tampil; "ciut" hanya berlaku di desktop
  const mini = collapsed && !mobileOpen;

  const renderItem = (item) => {
    const on = active(item);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={on ? "page" : undefined}
        className={cx(
          "group/item relative flex items-center gap-3 rounded-xl px-3 text-sm transition-all duration-300",
          mini ? "h-11 lg:h-10" : "h-11",
          on
            ? "bg-gradient-to-r from-aurora/[0.18] to-white/[0.04] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_0_24px_-12px_var(--color-aurora)]"
            : "text-ink/60 hover:bg-white/[0.06] hover:text-ink",
          mini && "lg:justify-center lg:px-0"
        )}
      >
        <span
          className={cx(
            "absolute left-0 top-1/2 w-[3px] -translate-y-1/2 rounded-full bg-aurora shadow-[0_0_10px_var(--color-aurora)] transition-all duration-500",
            on ? "h-5 opacity-100" : "h-0 opacity-0"
          )}
        />
        <span className="relative shrink-0">
          <item.icon
            className={cx(
              "h-[18px] w-[18px] transition-all duration-300 group-hover/item:scale-110",
              on ? "text-aurora" : "text-muted group-hover/item:text-ink"
            )}
          />
          {item.badge && unread > 0 && mini && (
            <span className="absolute -right-1.5 -top-1.5 hidden h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-navy lg:block" />
          )}
        </span>
        <span className={cx("flex-1 truncate transition-opacity duration-300", mini && "lg:hidden")}>{item.label}</span>
        {item.badge && unread > 0 && (
          <span className={cx("rounded-full bg-accent px-1.5 py-px text-[10px] font-bold text-white shadow-[0_0_10px_rgb(240_61_22/0.6)]", mini && "lg:hidden")}>
            {unread > 99 ? "99+" : unread}
          </span>
        )}
        {/* Tooltip saat sidebar diciutkan */}
        {mini && (
          <span className="glass-menu pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs text-ink opacity-0 transition-all duration-300 group-hover/item:translate-x-0 group-hover/item:opacity-100 lg:block">
            {item.label}
          </span>
        )}
      </Link>
    );
  };

  // Saat diciutkan, judul bagian diganti garis pendek (bagian pertama tanpa garis karena sudah ada pemisah di atas)
  const sectionTitle = (label, pertama = false) =>
    mini ? (
      pertama ? null : <div className="mx-auto my-2 hidden h-px w-6 bg-white/15 lg:block" />
    ) : (
      <p className="px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted/60">{label}</p>
    );

  return (
    <div className="min-h-dvh">
      {/* Latar gelap saat laci terbuka di ponsel */}
      <div
        className={cx(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-500 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={cx(
          "glass-strong fixed inset-y-3 left-3 z-50 flex w-[272px] flex-col rounded-3xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] print:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-[calc(100%+1rem)] lg:translate-x-0",
          collapsed && "lg:w-[84px]"
        )}
        aria-label="Menu dashboard"
      >
        {/* Kepala sidebar. Saat diciutkan: logo di tengah, tombol lebarkan di bawahnya. */}
        <div className={cx("flex items-center justify-between gap-2 px-4 pt-4", mini ? "lg:flex-col lg:justify-start lg:gap-3 lg:px-0" : "")}>
          <Link href="/dashboard" className="group flex min-w-0 items-center gap-2.5" title="SIAGA">
            <span className="relative shrink-0">
              <span className="absolute inset-0 rounded-full bg-aurora/40 opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100" />
              <Image src="/logo.png" alt="Logo SIAGA" width={36} height={36} className="relative h-9 w-9 object-contain" />
            </span>
            <span className={cx("min-w-0 leading-none", mini && "lg:hidden")}>
              <span className="block font-display text-lg font-semibold">SIAGA</span>
              <span className="text-[10px] text-muted">Panel {ROLE_LABEL[user.role]}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleCollapsed}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-muted transition hover:border-aurora/40 hover:text-aurora lg:flex"
            aria-label={collapsed ? "Lebarkan sidebar" : "Ciutkan sidebar"}
            title={collapsed ? "Lebarkan sidebar" : "Ciutkan sidebar"}
          >
            <FiChevronsLeft className={cx("h-4 w-4 transition-transform duration-500", collapsed && "rotate-180")} />
          </button>
          <button type="button" className={cx(btn.icon, "h-9 w-9 lg:hidden")} onClick={() => setMobileOpen(false)} aria-label="Tutup menu">
            <FiX className="h-4 w-4" />
          </button>
        </div>

        <div className={cx("mx-4 mt-4 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent", mini && "lg:mx-5")} />

        <nav className={cx("flex-1 space-y-5 overflow-y-auto overflow-x-visible px-3 py-4", mini && "lg:space-y-2 lg:overflow-visible lg:py-3")}>
          <div className="space-y-1">
            {sectionTitle("Monitoring", true)}
            {MENU.map(renderItem)}
          </div>
          {user.role === "admin" && (
            <div className="space-y-1">
              {sectionTitle("Administrasi")}
              {ADMIN_MENU.map(renderItem)}
            </div>
          )}
        </nav>

        {/* Kartu pengguna */}
        <div className="p-3">
          <div className={cx("glass-soft rounded-2xl p-2.5", mini && "lg:border-transparent lg:bg-transparent lg:p-0")}>
            <div className={cx("flex items-center gap-3", mini && "lg:justify-center")}>
              <Link href="/akun" title="Profil" className="shrink-0 rounded-full transition hover:ring-2 hover:ring-aurora/50">
                <Avatar nama={user.nama} />
              </Link>
              <div className={cx("min-w-0 flex-1", mini && "lg:hidden")}>
                <p className="truncate text-sm font-medium">{user.nama}</p>
                <p className="truncate text-[11px] text-muted">
                  {ROLE_LABEL[user.role]}
                  {user.kabupaten_nama ? ` · ${user.kabupaten_nama.replace("Kabupaten ", "Kab. ")}` : ""}
                </p>
              </div>
            </div>
            {/* Saat diciutkan hanya avatar (ke profil) dan tombol keluar yang tampil */}
            <div className={cx("mt-2 grid grid-cols-3 gap-1", mini && "lg:mt-1 lg:grid-cols-1")}>
              <FooterAction href="/akun" icon={FiUser} label="Profil" mini={mini} />
              <FooterAction href="/" icon={FiGlobe} label="Publik" mini={mini} />
              <form action={logout}>
                <button
                  className="group/fa flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs text-red-300/80 transition hover:bg-red-500/10 hover:text-red-200"
                  title="Keluar"
                >
                  <FiLogOut className="h-4 w-4" />
                  <span className={cx(mini && "lg:hidden")}>Keluar</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>

      <div
        className={cx(
          "transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          collapsed ? "lg:pl-[108px]" : "lg:pl-[296px]"
        )}
      >
        <header className="sticky top-0 z-30 px-3 pt-3 sm:px-4 lg:pl-0 print:hidden">
          <div className="glass-strong flex h-16 items-center justify-between gap-3 rounded-2xl px-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" className={cx(btn.icon, "lg:hidden")} onClick={() => setMobileOpen((o) => !o)} aria-label="Buka menu" aria-expanded={mobileOpen}>
                <Hamburger open={mobileOpen} />
              </button>
              <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Lokasi halaman">
                <Link href="/dashboard" className="hidden text-muted transition hover:text-ink sm:inline">Dashboard</Link>
                {current && current.href !== "/dashboard" && (
                  <>
                    <FiChevronRight className="hidden h-3.5 w-3.5 text-muted/60 sm:block" />
                    <span className="truncate font-medium">{current.label}</span>
                  </>
                )}
                {current?.href === "/dashboard" && <span className="font-medium sm:hidden">Ringkasan</span>}
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-muted xl:flex" title="Wilayah yang dapat Anda kelola">
                <FiMapPin className="h-3.5 w-3.5 text-aurora" />
                {user.kabupaten_nama ? `Wilayah tugas: ${user.kabupaten_nama}` : "Seluruh Sulawesi Selatan"}
              </span>
              <NotificationBell initialUnread={unread} allHref="/dashboard/notifikasi" />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-3 py-6 sm:px-4 lg:py-8 lg:pl-0 lg:pr-4">{children}</main>
      </div>
    </div>
  );
}

function FooterAction({ href, icon: Icon, label, mini }) {
  return (
    <Link
      href={href}
      title={label}
      className={cx("flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs text-ink/60 transition hover:bg-white/[0.07] hover:text-ink", mini && "lg:hidden")}
    >
      <Icon className="h-4 w-4" />
      <span className={cx(mini && "lg:hidden")}>{label}</span>
    </Link>
  );
}