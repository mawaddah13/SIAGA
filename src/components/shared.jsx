// Komponen server yang dipakai bersama halaman publik & dashboard.
import Link from "next/link";
import Image from "next/image";
import {
  FiChevronLeft, FiChevronRight, FiSearch, FiRotateCcw, FiMapPin, FiClock, FiArrowRight, FiBell, FiCheck, FiInfo,
  FiFlag, FiRefreshCw, FiActivity, FiDroplet, FiEdit3, FiCamera, FiTool, FiUsers, FiArchive,
} from "react-icons/fi";
import Select from "./Select";
import MapThumb from "./MapThumb";
import { FilterPanel, Locked } from "./Kontrol";
import { LihatFoto } from "./Galeri";
import { DaftarKartu, KartuData, IkonBulat } from "./KartuData";
import { alasanKelolaWilayah } from "@/lib/izin";
import {
  KategoriBadge, RisikoBadge, StatusBadge, PeringatanBadge, PeringatanStatusBadge, SimulasiBadge,
  Card, EmptyState, FilterField, inputCls, btn, cx, reveal, DisasterIcon,
} from "./ui";
import { toQueryString } from "@/lib/filters";
import { formatWaktu, formatRelatif, kodeKejadian } from "@/lib/format";
import { JENIS_RIWAYAT } from "@/lib/constants";
import { tandaiDibaca, bukaNotifikasi, tandaiSemuaDibaca } from "@/actions/akun";

export function Pagination({ basePath, sp, page, pages, total }) {
  if (pages <= 1) return total ? <p className="mt-4 text-xs text-muted">Menampilkan {total} data.</p> : null;
  const link = (p) => `${basePath}${toQueryString(sp, { page: String(p) })}`;
  const nums = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(pages, page + 2); p++) nums.push(p);
  return (
    <nav className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="Halaman">
      <p className="text-xs text-muted">Total {total} data · halaman {page} dari {pages}</p>
      <div className="flex items-center gap-1">
        <PageLink href={link(page - 1)} disabled={page <= 1} label="Sebelumnya"><FiChevronLeft className="h-4 w-4" /></PageLink>
        {nums.map((p) => (
          <PageLink key={p} href={link(p)} active={p === page}>{p}</PageLink>
        ))}
        <PageLink href={link(page + 1)} disabled={page >= pages} label="Berikutnya"><FiChevronRight className="h-4 w-4" /></PageLink>
      </div>
    </nav>
  );
}

function PageLink({ href, children, active, disabled, label }) {
  const cls = cx(
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm transition",
    active ? "border-accent/60 bg-accent/15 text-ink" : "border-line text-muted hover:border-white/25 hover:text-ink",
    disabled && "pointer-events-none opacity-40"
  );
  return disabled ? <span className={cls} aria-label={label}>{children}</span> : <Link href={href} className={cls} aria-label={label}>{children}</Link>;
}

// Formulir filter berbasis URL (GET): bisa dibagikan/di-bookmark dan tetap berfungsi tanpa JavaScript
export function KejadianFilterForm({ action, sp, kabupaten, showArsip = false, showSort = true }) {
  const v = (k) => (typeof sp[k] === "string" ? sp[k] : "");
  const aktif = ["q", "kategori", "kabupaten", "status", "risiko", "dari", "sampai", "arsip"].filter((k) => v(k)).length;
  return (
    <FilterPanel action={action} resetHref={action} aktif={aktif}>
      <FilterField label="Cari kejadian" htmlFor="f-q" className="sm:col-span-2">
        <div className="relative">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="f-q" name="q" defaultValue={v("q")} placeholder="Nama kejadian, deskripsi, atau alamat" className={cx(inputCls, "pl-10")} />
        </div>
      </FilterField>
      <FilterField label="Jenis bencana">
        <Select name="kategori" defaultValue={v("kategori")} aria-label="Jenis bencana">
          <option value="">Semua jenis</option>
          <option value="banjir">Banjir</option>
          <option value="longsor">Tanah longsor</option>
        </Select>
      </FilterField>
      <FilterField label="Kabupaten / kota">
        <Select name="kabupaten" defaultValue={v("kabupaten")} aria-label="Kabupaten/kota">
          <option value="">Semua wilayah</option>
          {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </Select>
      </FilterField>
      <FilterField label="Status">
        <Select name="status" defaultValue={v("status")} aria-label="Status">
          <option value="">Semua status</option>
          <option value="berjalan">Belum selesai</option>
          <option value="aktif">Aktif</option>
          <option value="penanganan">Dalam penanganan</option>
          <option value="selesai">Selesai</option>
        </Select>
      </FilterField>
      <FilterField label="Tingkat risiko">
        <Select name="risiko" defaultValue={v("risiko")} aria-label="Tingkat risiko">
          <option value="">Semua risiko</option>
          <option value="rendah">Rendah</option>
          <option value="sedang">Sedang</option>
          <option value="tinggi">Tinggi</option>
          <option value="ekstrem">Ekstrem</option>
        </Select>
      </FilterField>
      <FilterField label="Dari tanggal" htmlFor="f-dari">
        <input id="f-dari" type="date" name="dari" defaultValue={v("dari")} className={inputCls} />
      </FilterField>
      <FilterField label="Sampai tanggal" htmlFor="f-sampai">
        <input id="f-sampai" type="date" name="sampai" defaultValue={v("sampai")} className={inputCls} />
      </FilterField>
      {showSort && (
        <FilterField label="Urutkan">
          <Select name="sort" defaultValue={v("sort") || "terbaru"} aria-label="Urutkan">
            <option value="terbaru">Terbaru</option>
            <option value="terlama">Terlama</option>
            <option value="risiko">Risiko tertinggi</option>
            <option value="wilayah">Nama wilayah</option>
          </Select>
        </FilterField>
      )}
      {showArsip && (
        <FilterField label="Arsip" className="flex flex-col">
          <label className="flex h-[42px] cursor-pointer items-center gap-2.5 rounded-xl glass-soft px-3.5 text-sm text-ink/85 transition hover:bg-white/[0.07]">
            <input type="checkbox" name="arsip" value="1" defaultChecked={v("arsip") === "1"} className="h-4 w-4 accent-aurora" /> Tampilkan yang diarsipkan
          </label>
        </FilterField>
      )}
    </FilterPanel>
  );
}

// Daftar kejadian dalam bentuk kartu (publik) atau tabel (dashboard)
// user (opsional, dashboard): menampilkan tombol Ubah, atau tombol terkunci beserta alasannya
export function KejadianList({ rows, hrefBase = "/kejadian", variant = "card", emptyAction, user = null }) {
  if (rows.length === 0) {
    return (
      <Card>
        <EmptyState title="Data tidak ditemukan" description="Tidak ada kejadian yang cocok dengan filter yang dipilih." action={emptyAction} />
      </Card>
    );
  }
  if (variant === "table") {
    const alasanUbah = (r) => user && alasanKelolaWilayah(user, { kabupatenId: r.kabupaten_id, kabupatenNama: r.kabupaten_nama, diarsipkan: Boolean(r.diarsipkan_at) });
    const tombolUbah = (r) => {
      if (!user) return null;
      const alasan = alasanUbah(r);
      return alasan ? (
        <Locked reason={alasan}>Ubah</Locked>
      ) : (
        <Link href={`${hrefBase}/${r.id}/edit`} className={btn.small}><FiEdit3 className="h-3 w-3" /> Ubah</Link>
      );
    };
    return (
      <>
        <DaftarKartu>
          {rows.map((r) => (
            <KartuData
              key={r.id}
              redup={Boolean(r.diarsipkan_at)}
              avatar={
                <IkonBulat className={r.kategori_kode === "longsor" ? "bg-amber-500/15 text-amber-300" : "bg-sky-500/15 text-sky-300"}>
                  <DisasterIcon kode={r.kategori_kode} className="h-4 w-4" />
                </IkonBulat>
              }
              judul={r.judul}
              sub={`${kodeKejadian(r.id)}${r.diarsipkan_at ? " · Diarsipkan" : ""}`}
              badge={<StatusBadge status={r.status} />}
              detail={[
                ["Wilayah", r.kabupaten_nama.replace("Kabupaten ", "Kab. ")],
                ["Kecamatan", r.kecamatan_nama],
                ["Waktu", formatWaktu(r.waktu_kejadian)],
                ["Risiko", <RisikoBadge key="r" kode={r.risiko_kode} nama={r.risiko_nama} prefix={false} />],
                ["Jenis", r.kategori_nama],
              ]}
              aksi={
                <>
                  <Link href={`${hrefBase}/${r.id}`} className={btn.small}>Lihat detail</Link>
                  {tombolUbah(r)}
                </>
              }
            />
          ))}
        </DaftarKartu>
        <Card className="hidden overflow-hidden md:block print:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="border-b border-line bg-white/[0.02] text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Kejadian</th>
                  <th className="px-4 py-3 font-medium">Wilayah</th>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">Risiko</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className={cx("transition hover:bg-white/[0.03]", r.diarsipkan_at && "opacity-60")}>
                    <td className="max-w-xs px-4 py-3">
                      <div className="flex items-center gap-2">
                        <KategoriBadge kode={r.kategori_kode} nama={r.kategori_nama} />
                        <span className="text-xs text-muted">{kodeKejadian(r.id)}</span>
                      </div>
                      <Link href={`${hrefBase}/${r.id}`} className="mt-1 line-clamp-2 block font-medium hover:text-aurora">{r.judul}</Link>
                      {r.diarsipkan_at && <span className="text-xs text-red-300">Diarsipkan</span>}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      <span className="block text-ink/90">{r.kabupaten_nama.replace("Kabupaten ", "Kab. ")}</span>
                      Kec. {r.kecamatan_nama}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{formatWaktu(r.waktu_kejadian)}</td>
                    <td className="px-4 py-3"><RisikoBadge kode={r.risiko_kode} nama={r.risiko_nama} prefix={false} /></td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Link href={`${hrefBase}/${r.id}`} className={btn.small}>Detail</Link>
                        {tombolUbah(r)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </>
    );
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {rows.map((r, i) => (
        <Link key={r.id} href={`${hrefBase}/${r.id}`} className="group block" {...reveal(i % 6, "", 70)}>
          <Card hover className="flex h-full flex-col overflow-hidden">
            <div className="relative aspect-[16/7] overflow-hidden">
              <MapThumb lat={r.latitude} lng={r.longitude} zoom={12} tint={r.kategori_kode} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06141c] via-transparent to-transparent" />
            </div>
            <div className="flex flex-1 flex-col p-5 pt-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <KategoriBadge kode={r.kategori_kode} nama={r.kategori_nama} />
              <RisikoBadge kode={r.risiko_kode} nama={r.risiko_nama} />
              <StatusBadge status={r.status} />
              {r.is_simulasi && <SimulasiBadge />}
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold leading-snug transition-colors duration-300 group-hover:text-aurora">{r.judul}</h3>
            <div className="mt-3 space-y-1 text-xs text-muted">
              <p className="flex items-center gap-1.5"><FiMapPin className="h-3.5 w-3.5" /> Kec. {r.kecamatan_nama}, {r.kabupaten_nama}</p>
              <p className="flex items-center gap-1.5"><FiClock className="h-3.5 w-3.5" /> {formatWaktu(r.waktu_kejadian)}</p>
            </div>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium text-muted transition-colors duration-300 group-hover:text-ink">
              Lihat detail <FiArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

// Garis waktu perkembangan kejadian (ikon sesuai jenis perubahan)
const IKON_RIWAYAT = {
  dibuat: FiFlag, status: FiRefreshCw, risiko: FiActivity, kondisi: FiDroplet, wilayah: FiMapPin, data: FiEdit3,
  foto: FiCamera, penanganan: FiTool, dampak: FiUsers, arsip: FiArchive, pulih: FiRotateCcw,
};

// foto: semua foto kejadian; tiap catatan hanya menampilkan foto miliknya
export function Timeline({ items, foto = [], kelola }) {
  if (items.length === 0) return <p className="text-sm text-muted">Belum ada riwayat.</p>;
  return (
    <ol className="relative space-y-5 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-white/10">
      {items.map((r, i) => {
        const Icon = IKON_RIWAYAT[r.jenis] ?? FiEdit3;
        return (
          <li key={r.id} className="relative flex gap-4" {...reveal(Math.min(i, 6), "", 60)}>
            <span
              className={cx(
                "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                i === 0 ? "border-aurora/50 bg-[#0b2a2a] text-aurora shadow-[0_0_14px_-2px_var(--color-aurora)]" : "border-white/15 bg-[#0c1f28] text-muted"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{JENIS_RIWAYAT[r.jenis] ?? r.jenis}</span>
                {r.status_baru && r.jenis !== "dibuat" && <StatusBadge status={r.status_baru} />}
                {r.jenis === "risiko" && r.risiko_baru_kode && <RisikoBadge kode={r.risiko_baru_kode} nama={r.risiko_baru} />}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{r.keterangan}</p>
              <p className="mt-1 text-xs text-muted">
                {formatWaktu(r.created_at)} {r.user_nama ? `· ${r.user_nama}` : ""}
              </p>
              <LihatFoto items={foto.filter((f) => f.riwayat_id === r.id)} kelola={kelola} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function PeringatanCard({ p, href, actions, highlight = false, order = 0 }) {
  const tone = { waspada: "bg-warn-waspada shadow-[0_0_14px_var(--color-warn-waspada)]", siaga: "bg-warn-siaga shadow-[0_0_14px_var(--color-warn-siaga)]", awas: "bg-warn-awas shadow-[0_0_14px_var(--color-warn-awas)]" }[p.tingkat_kode];
  return (
    <Card reveal={order} className={cx("relative overflow-hidden p-5 pl-6", p.status !== "aktif" && "opacity-75", highlight && "ring-2 ring-aurora/50")}>
      <span className={cx("absolute inset-y-0 left-0 w-1", tone)} />
      <div className="flex flex-wrap items-center gap-1.5">
        <PeringatanBadge kode={p.tingkat_kode} nama={p.tingkat_nama} />
        <KategoriBadge kode={p.kategori_kode} nama={p.kategori_nama} />
        <PeringatanStatusBadge status={p.status} />
        {p.is_simulasi && <SimulasiBadge />}
      </div>
      <h3 className="mt-3 font-semibold leading-snug">
        {href ? <Link href={href} className="transition-colors duration-300 hover:text-aurora">{p.judul}</Link> : p.judul}
      </h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted">{p.deskripsi}</p>
      <dl className="mt-3 grid gap-1 text-xs text-muted sm:grid-cols-2">
        <div><dt className="inline">Wilayah: </dt><dd className="inline text-ink/80">{p.wilayah_nama}</dd></div>
        <div><dt className="inline">Terbit: </dt><dd className="inline text-ink/80">{formatWaktu(p.waktu_terbit)}</dd></div>
        <div className="sm:col-span-2"><dt className="inline">Berlaku sampai: </dt><dd className="inline text-ink/80">{p.berlaku_sampai ? formatWaktu(p.berlaku_sampai) : "Sampai diakhiri petugas"}</dd></div>
      </dl>
      {actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">{actions}</div>}
    </Card>
  );
}

export function NotifikasiList({ data, basePath, sp }) {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-full glass-soft p-1 text-sm">
          <Link href={basePath} className={cx("rounded-full px-4 py-1.5 transition", sp.filter !== "belum" ? "bg-white/[0.12] text-ink" : "text-muted hover:text-ink")}>Semua</Link>
          <Link href={`${basePath}?filter=belum`} className={cx("rounded-full px-4 py-1.5 transition", sp.filter === "belum" ? "bg-white/[0.12] text-ink" : "text-muted hover:text-ink")}>Belum dibaca</Link>
        </div>
        <form action={tandaiSemuaDibaca}>
          <button className={btn.secondary}><FiCheck className="h-4 w-4" /> Tandai semua dibaca</button>
        </form>
      </div>
      <Card className="overflow-hidden">
        {data.rows.length === 0 ? (
          <EmptyState icon={FiBell} title="Tidak ada notifikasi" description="Notifikasi akan muncul saat ada kejadian, perkembangan, atau peringatan yang relevan." />
        ) : (
          <ul className="divide-y divide-line">
            {data.rows.map((n) => (
              <li key={n.id} className={cx("flex items-start gap-4 px-5 py-4 transition hover:bg-white/[0.03]", !n.is_read && "bg-aurora/[0.04]")}>
                <span className={cx("mt-0.5 h-10 w-[3px] shrink-0 rounded-full", n.is_read ? "bg-white/10" : "bg-aurora shadow-[0_0_10px_var(--color-aurora)]")} aria-label={n.is_read ? "Sudah dibaca" : "Belum dibaca"} />
                <div className="min-w-0 flex-1">
                  <p className={cx("text-sm", !n.is_read && "font-semibold")}>{n.judul}</p>
                  <p className="mt-0.5 text-sm text-muted">{n.pesan}</p>
                  <p className="mt-1 text-xs text-muted/70">{formatRelatif(n.created_at)}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  {n.link && (
                    <form action={bukaNotifikasi}>
                      <input type="hidden" name="id" value={n.id} />
                      <button className={btn.small}>Buka</button>
                    </form>
                  )}
                  {!n.is_read && (
                    <form action={tandaiDibaca}>
                      <input type="hidden" name="id" value={n.id} />
                      <button className={btn.small} title="Tandai dibaca"><FiCheck className="h-3.5 w-3.5" /></button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Pagination basePath={basePath} sp={sp} page={data.page} pages={data.pages} total={data.total} />
    </>
  );
}

export function Footer() {
  const kolom = [
    ["Jelajahi", [["/peta", "Peta bencana"], ["/kejadian", "Kejadian"], ["/peringatan", "Peringatan dini"], ["/risiko", "Tingkat risiko"], ["/statistik", "Statistik"]]],
    ["Akun", [["/daftar", "Daftar masyarakat"], ["/login", "Masuk"], ["/akun", "Wilayah pantauan"], ["/notifikasi", "Notifikasi"]]],
  ];
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6 print:hidden">
      <div data-reveal="" className="glass rounded-[28px] p-7 sm:p-10">
        <div className="grid gap-10 md:grid-cols-[1.3fr_0.7fr_0.7fr_1.3fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Image src="/logo.png" alt="Logo SIAGA" width={32} height={32} className="h-8 w-8 object-contain" />
              <span className="font-display text-xl font-semibold">SIAGA</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Sistem Informasi Ancaman dan Geografis Bencana Sulawesi Selatan. Monitoring, pemetaan tingkat risiko, dan peringatan dini banjir & tanah longsor.
            </p>
          </div>
          {kolom.map(([judul, links]) => (
            <div key={judul} className="text-sm">
              <p className="font-display text-base font-semibold">{judul}</p>
              <ul className="mt-4 space-y-2.5 text-muted">
                {links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="group inline-flex items-center gap-1.5 transition duration-300 hover:text-ink">
                      <span className="h-px w-0 bg-aurora transition-all duration-300 group-hover:w-3" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="glass-soft rounded-2xl p-4 text-xs leading-relaxed text-muted">
            <p className="flex items-center gap-2 font-medium text-ink">
              <FiInfo className="h-3.5 w-3.5 text-aurora" /> Catatan data
            </p>
            <p className="mt-2">
              Data bertanda <b className="text-ink/90">simulasi</b> dibuat untuk demonstrasi sistem dan bukan laporan kejadian nyata. Tingkat risiko dihitung dengan aturan sederhana dan bukan penilaian resmi pemerintah. Untuk informasi resmi, ikuti BPBD Sulawesi Selatan, BNPB, dan BMKG.
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} SIAGA · Provinsi Sulawesi Selatan</p>
          <p>Peta © OpenStreetMap contributors</p>
        </div>
      </div>
    </footer>
  );
}