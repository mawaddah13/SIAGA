// landing page (src/app/page.jsx) — gaya kaca/aurora: hero berlatar pemandangan aurora, bilah pencarian kaca,
// carousel kartu bertumpuk, garis waktu tingkat peringatan, slider edukasi, dan konten yang muncul saat di-scroll.
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import Image from "next/image";
import {
  FiArrowRight, FiMap, FiAlertTriangle, FiBell, FiSearch, FiMapPin, FiClock, FiUsers, FiBarChart2,
  FiUserPlus, FiInfo, FiShield, FiChevronDown, FiActivity,
} from "react-icons/fi";
import MapView from "@/components/MapView";
import MapThumb from "@/components/MapThumb";
import HeroScene from "@/components/HeroScene";
import PublicShell from "@/components/PublicShell";
import { FanCarousel, Slider } from "@/components/Carousels";
import { CountUp, FlashToast } from "@/components/client";
import { MonthlyChart, Donut } from "@/components/charts";
import {
  Card, Eyebrow, SectionHeading, KategoriBadge, RisikoBadge, StatusBadge, PeringatanBadge, SimulasiBadge,
  DisasterIcon, btn, cx, reveal,
} from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getRingkasan, getPerBulan, getPerRisiko, getWilayahAktif } from "@/lib/data/stats";
import { getMarkers, getKejadianTerbaru } from "@/lib/data/kejadian";
import { expirePeringatan, getPeringatanAktif } from "@/lib/data/peringatan";
import { getInformasiPublik, getPantauan, getTingkatPeringatanList, getKabupatenList } from "@/lib/data/referensi";
import { formatRelatif, formatWaktu } from "@/lib/format";
import Select from "@/components/Select";

const hasHeroImage = fs.existsSync(path.join(process.cwd(), "public", "hero.jpg"));

const WARN_HEX = { waspada: "#FACC15", siaga: "#FB923C", awas: "#EF4444" };
const RISIKO_NAMA = ["Rendah", "Sedang", "Tinggi", "Ekstrem"];

// "[Simulasi] Banjir di ..." -> "Banjir di ..." (penanda simulasi tetap tampil sebagai badge)
const bersihkanJudul = (j) => j.replace(/^\[Simulasi\]\s*/i, "");

export default async function HomePage({ searchParams }) {
  const sp = await searchParams;
  await expirePeringatan();
  const user = await getCurrentUser();

  const [ringkasan, perBulan, perRisiko, wilayahAktif, markers, terbaru, peringatan, informasi, tingkat, kabupaten, pantauan] =
    await Promise.all([
      getRingkasan({}),
      getPerBulan({}),
      getPerRisiko({ status: "berjalan" }),
      getWilayahAktif(8),
      getMarkers(),
      getKejadianTerbaru(7),
      getPeringatanAktif({ limit: 7 }),
      getInformasiPublik(),
      getTingkatPeringatanList(),
      getKabupatenList(),
      user?.role === "masyarakat" ? getPantauan(user.id) : Promise.resolve(null),
    ]);

  const berjalan = markers.filter((m) => m.status !== "selesai");
  const pengumuman = informasi.filter((i) => i.tipe === "pengumuman");
  const edukasi = informasi.filter((i) => i.tipe === "edukasi");

  return (
    <PublicShell>
      <FlashToast code={sp?.pesan} />

      {/* ================= HERO =================
          Ditarik ke atas (-mt) agar berada di belakang navbar kaca yang menempel */}
      <section className="relative isolate -mt-[76px] overflow-hidden">
        <div className="absolute inset-0 -z-10">
          {hasHeroImage ? (
            <Image src="/hero.jpg" alt="" fill priority className="object-cover" sizes="100vw" />
          ) : (
            <HeroScene uid="hero" className="h-full w-full" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#04111a]/85 via-[#04111a]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-navy" />
        </div>

        <div className="mx-auto flex min-h-[94svh] max-w-6xl flex-col justify-end px-4 pb-10 pt-32 sm:px-6">
          <div className="max-w-2xl">
            <h1 className="animate-fade-up font-display text-5xl font-semibold leading-[1.04] [animation-delay:120ms] sm:text-6xl lg:text-7xl">
              Kenali risikonya,
              <br />
              <span className="text-aurora-gradient italic">siaga</span> sebelum bencana
            </h1>
            <p className="animate-fade-up mt-5 max-w-xl text-base leading-relaxed text-ink/80 [animation-delay:220ms] sm:text-lg">
              Pantau kejadian banjir dan tanah longsor di Sulawesi Selatan, lihat tingkat risiko tiap wilayah, dan terima peringatan dini yang diperbarui langsung oleh petugas, semua dalam satu sistem.
            </p>
            <div className="animate-fade-up mt-8 flex flex-wrap gap-3 [animation-delay:320ms]">
              <Link href="/peta" className={btn.primary}>
                <FiMap className="h-4 w-4" /> Buka peta bencana
              </Link>
              <Link href="/peringatan" className={btn.secondary}>
                Lihat peringatan <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Bilah pencarian kaca */}
          <form
            action="/kejadian"
            method="get"
            className="glass-strong animate-fade-up mt-12 grid gap-1 rounded-2xl p-2 [animation-delay:440ms] sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_1fr_1fr_auto]"
          >
            <SearchField label="Jenis bencana" name="kategori">
              <option value="">Semua jenis</option>
              <option value="banjir">Banjir</option>
              <option value="longsor">Tanah longsor</option>
            </SearchField>
            <SearchField label="Kabupaten / kota" name="kabupaten">
              <option value="">Seluruh Sulawesi Selatan</option>
              {kabupaten.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </SearchField>
            <SearchField label="Status" name="status">
              <option value="">Semua status</option>
              <option value="berjalan">Belum selesai</option>
              <option value="aktif">Aktif</option>
              <option value="penanganan">Dalam penanganan</option>
              <option value="selesai">Selesai</option>
            </SearchField>
            <SearchField label="Tingkat risiko" name="risiko">
              <option value="">Semua risiko</option>
              <option value="rendah">Rendah</option>
              <option value="sedang">Sedang</option>
              <option value="tinggi">Tinggi</option>
              <option value="ekstrem">Ekstrem</option>
            </SearchField>
            <button className={cx(btn.primary, "rounded-xl px-7 py-3.5 sm:col-span-2 lg:col-span-1")}>
              <FiSearch className="h-4 w-4" /> Cari kejadian
            </button>
          </form>

          <a href="#kondisi" className="animate-fade-up mx-auto mt-10 flex flex-col items-center gap-1 text-xs text-muted transition hover:text-ink [animation-delay:600ms]">
            Gulir untuk melihat kondisi terkini
            <FiChevronDown className="h-4 w-4 animate-bounce" />
          </a>
        </div>
      </section>

      {/* Pengumuman dari admin */}
      {pengumuman.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6" data-reveal="">
          <div className="glass flex items-start gap-3 rounded-2xl px-5 py-4 text-sm">
            <span className="rounded-full bg-aurora/15 p-1.5"><FiInfo className="h-4 w-4 text-aurora" /></span>
            <p className="pt-0.5"><b>{pengumuman[0].judul}.</b> <span className="text-muted">{pengumuman[0].isi}</span></p>
          </div>
        </div>
      )}

      {/* ================= WILAYAH PANTAUAN (masyarakat login) ================= */}
      {pantauan && (
        <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3" data-reveal="">
            <div>
              <Eyebrow>Untuk Anda</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Wilayah pantauan Anda</h2>
            </div>
            <Link href="/akun" className={btn.secondary}><FiBell className="h-4 w-4" /> Atur pantauan & notifikasi</Link>
          </div>
          {pantauan.length === 0 ? (
            <Card reveal={1} className="p-6 text-sm text-muted">
              Anda belum memilih wilayah pantauan. <Link href="/akun" className="text-aurora hover:underline">Pilih wilayah</Link> untuk menerima notifikasi kejadian dan peringatan.
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pantauan.map((w, i) => (
                <Link key={w.id} href={`/peta?kabupaten=${w.id}`} {...reveal(i)} className="group block">
                  <div className={cx("glass lift sheen relative h-full overflow-hidden rounded-2xl p-5", w.peringatan_aktif > 0 && "border-warn-siaga/40")}>
                    <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-aurora/10 blur-2xl transition-all duration-700 group-hover:bg-aurora/25" />
                    <p className="relative font-display text-xl font-semibold">{w.nama.replace("Kabupaten ", "")}</p>
                    <p className="relative mt-3 text-sm text-muted"><b className="text-ink">{w.kejadian_berjalan}</b> kejadian belum selesai</p>
                    <p className={cx("relative mt-1 text-sm", w.peringatan_aktif ? "text-warn-siaga" : "text-muted")}>
                      {w.peringatan_aktif ? `${w.peringatan_aktif} peringatan berlaku` : "Tidak ada peringatan"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================= KONDISI TERKINI + PETA ================= */}
      <section id="kondisi" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div data-reveal="left">
            <p className="text-sm text-muted">Kondisi terkini dari database SIAGA</p>
            <p className="mt-3 font-display text-7xl font-semibold leading-none sm:text-8xl">
              <CountUp value={ringkasan.total} />
              <span className="text-aurora">+</span>
            </p>
            <p className="mt-3 max-w-sm text-ink/80">kejadian banjir dan tanah longsor tercatat di Sulawesi Selatan.</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <MiniStat label="Sedang aktif" value={ringkasan.aktif} dot="bg-accent" />
              <MiniStat label="Dalam penanganan" value={ringkasan.penanganan} dot="bg-risk-sedang" />
              <MiniStat label="Banjir" value={ringkasan.banjir} dot="bg-banjir" />
              <MiniStat label="Tanah longsor" value={ringkasan.longsor} dot="bg-longsor" />
            </div>
            <Link href="/statistik" className="group mt-8 inline-flex items-center gap-2 text-sm text-aurora transition hover:text-ink">
              Lihat statistik lengkap <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div data-reveal="right" className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[40px] bg-aurora/10 blur-3xl" />
            <div className="glass rounded-[28px] p-2">
              <MapView
                markers={berjalan}
                className="h-[440px] rounded-[22px]"
                labels={kabupaten.map((k) => ({ id: k.id, nama: k.nama, lat: k.latitude, lng: k.longitude, jumlah: berjalan.filter((m) => m.kabupaten_id === k.id).length }))}
              />
            </div>
            <div className="glass-strong animate-float absolute -bottom-6 left-6 hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex">
              <span className="relative flex h-3 w-3">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />
                <span className="relative h-3 w-3 rounded-full bg-accent" />
              </span>
              <p className="text-sm"><b>{berjalan.length}</b> <span className="text-muted">titik belum selesai di peta</span></p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= KEJADIAN TERBARU (kartu bertumpuk) ================= */}
      {terbaru.length > 0 && (
        <section className="overflow-hidden py-16">
          <SectionHeading eyebrow="Laporan terbaru dari petugas lapangan" title="Kejadian Terbaru" />
          <div data-reveal="zoom" className="px-4">
            <FanCarousel label="kejadian terbaru">
              {terbaru.map((k) => <KejadianCard key={k.id} k={k} />)}
            </FanCarousel>
          </div>
          <div className="mt-6 text-center" data-reveal="">
            <Link href="/kejadian" className={btn.secondary}>Semua kejadian <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" /></Link>
          </div>
        </section>
      )}

      {/* ================= PERINGATAN DINI ================= */}
      <section className="overflow-hidden py-16">
        <SectionHeading eyebrow="Informasi kewaspadaan yang sedang berlaku" title="Peringatan Dini" />
        {peringatan.length === 0 ? (
          <div className="mx-auto max-w-xl px-4">
            <Card reveal={0} className="p-8 text-center text-sm text-muted">Tidak ada peringatan dini yang sedang berlaku.</Card>
          </div>
        ) : (
          <div data-reveal="zoom" className="px-4">
            <FanCarousel label="peringatan dini">
              {peringatan.map((p) => <PeringatanFanCard key={p.id} p={p} />)}
            </FanCarousel>
          </div>
        )}
      </section>

      {/* ================= WILAYAH PERLU DIPERHATIKAN ================= */}
      {wilayahAktif.length > 0 && (
        <section className="overflow-hidden py-16">
          <SectionHeading eyebrow="Kabupaten/kota dengan kejadian yang belum selesai" title="Wilayah Perlu Diperhatikan" />
          <div data-reveal="zoom" className="px-4">
            <FanCarousel label="wilayah" initial={Math.floor(wilayahAktif.length / 2)}>
              {wilayahAktif.map((w) => <WilayahCard key={w.id} w={w} />)}
            </FanCarousel>
          </div>
        </section>
      )}

      {/* ================= TINGKAT PERINGATAN (garis waktu) ================= */}
      <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
        <SectionHeading
          eyebrow="Apa yang perlu dilakukan masyarakat"
          title="Tiga Tingkat Peringatan"
          description="Tingkat peringatan menunjukkan kewaspadaan yang perlu diambil. Ini berbeda dengan tingkat risiko, yang menggambarkan besarnya dampak suatu kejadian."
        />
        <div className="relative">
          <div className="absolute bottom-10 left-1/2 top-10 hidden w-px bg-gradient-to-b from-transparent via-white/20 to-transparent md:block" />
          {tingkat.map((t, i) => {
            const flip = i % 2 === 1;
            const hex = WARN_HEX[t.kode] ?? "#3DDBB0";
            return (
              <div key={t.kode} className="relative grid items-center gap-8 py-10 md:grid-cols-2 md:gap-20">
                <span
                  className="absolute left-1/2 top-1/2 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-navy md:block"
                  style={{ background: hex, boxShadow: `0 0 18px ${hex}` }}
                />
                <div className={cx("flex justify-center", flip && "md:order-2")} data-reveal={flip ? "right" : "left"}>
                  <Orbs uid={`orb-${t.kode}`} hex={hex} flip={flip} />
                </div>
                <div className={cx(flip && "md:order-1 md:text-right")} data-reveal={flip ? "left" : "right"} style={{ "--d": "120ms" }}>
                  <PeringatanBadge kode={t.kode} nama={`Tingkat ${i + 1}`} />
                  <h3 className="mt-3 font-display text-3xl font-semibold" style={{ color: hex }}>{t.nama}</h3>
                  <p className="mt-3 leading-relaxed text-ink/80">{t.keterangan}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-6 flex justify-center" data-reveal="">
          <div className="glass flex flex-wrap items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs text-muted">
            <span className="mr-1">Tingkat risiko:</span>
            {["rendah", "sedang", "tinggi", "ekstrem"].map((k, i) => <RisikoBadge key={k} kode={k} nama={RISIKO_NAMA[i]} prefix={false} />)}
            <Link href="/risiko" className="ml-1 text-aurora hover:underline">lihat per wilayah →</Link>
          </div>
        </div>
      </section>

      {/* ================= EDUKASI (slider) ================= */}
      {edukasi.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <SectionHeading eyebrow="Langkah sederhana yang menyelamatkan" title="Edukasi Kesiapsiagaan" />
          <div data-reveal="">
            <Slider label="edukasi" interval={8000}>
              {edukasi.map((e, i) => (
                <div key={e.id} className="glass grid overflow-hidden rounded-[28px] md:grid-cols-[1.15fr_0.85fr]">
                  <div className="flex flex-col justify-center p-7 sm:p-10">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-aurora to-aurora-2 text-navy shadow-[0_0_24px_-6px_var(--color-aurora)]">
                        <FiShield className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-medium">Tim SIAGA</p>
                        <p className="text-xs text-muted">Edukasi {i + 1} dari {edukasi.length}</p>
                      </div>
                    </div>
                    <h3 className="mt-6 font-display text-2xl font-semibold leading-snug sm:text-3xl">{e.judul}</h3>
                    <p className="mt-4 leading-relaxed text-ink/80">{e.isi}</p>
                  </div>
                  <div className="relative min-h-56 overflow-hidden">
                    <HeroScene uid={`edu-${e.id}`} className="absolute inset-0 h-full w-full scale-125" tint={i % 2 ? "#2bb8d6" : undefined} />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0a1d25] via-transparent to-transparent md:from-[#0b1f27]/70" />
                  </div>
                </div>
              ))}
            </Slider>
          </div>
        </section>
      )}

      {/* ================= STATISTIK ================= */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Gambaran dari data yang tercatat" title="Statistik Singkat" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Card reveal={0} className="p-6 lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Kejadian 12 bulan terakhir</h3>
              <Link href="/statistik" className="text-xs text-muted transition hover:text-aurora">Statistik lengkap →</Link>
            </div>
            <MonthlyChart data={perBulan} />
          </Card>
          <Card reveal={1} className="p-6">
            <h3 className="mb-5 font-display text-lg font-semibold">Risiko kejadian berjalan</h3>
            <Donut items={perRisiko} size={140} />
          </Card>
        </div>
      </section>

      {/* ================= TENTANG SIAGA ================= */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Satu sistem untuk petugas dan masyarakat" title="Tentang SIAGA" />
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {FITUR.map((f, i) => (
            <div key={f.title} {...reveal(i, "", 70)} className="group flex gap-4 rounded-2xl p-3 transition duration-500 hover:bg-white/[0.04]">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-aurora transition-all duration-500 group-hover:scale-110 group-hover:border-aurora/40 group-hover:shadow-[0_0_24px_-6px_var(--color-aurora)]">
                <f.icon className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h3 className="font-medium">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= AJAKAN (guest) ================= */}
      {!user && (
        <section className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6">
          <div data-reveal="zoom" className="glass relative overflow-hidden rounded-[32px] px-6 py-14 text-center sm:px-12">
            <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-aurora/20 blur-3xl" />
            <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-aurora-2/20 blur-3xl" />
            <h2 className="relative font-display text-3xl font-semibold sm:text-4xl">Pantau wilayah tempat Anda tinggal</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-ink/75">
              Buat akun masyarakat secara gratis, pilih kabupaten/kota yang ingin dipantau, dan dapatkan pemberitahuan saat ada kejadian atau peringatan baru.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/daftar" className={btn.primary}><FiUserPlus className="h-4 w-4" /> Daftar sekarang</Link>
              <Link href="/login" className={btn.secondary}>Sudah punya akun? Masuk</Link>
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}

const FITUR = [
  { icon: FiUsers, title: "Dilaporkan petugas", text: "Data kejadian diinput dan diperbarui oleh petugas setiap kabupaten/kota." },
  { icon: FiMap, title: "Peta titik kejadian", text: "Setiap kejadian punya koordinat, sehingga lokasinya bisa dilihat langsung di peta." },
  { icon: FiActivity, title: "Tingkat risiko", text: "Penilaian Rendah sampai Ekstrem untuk tiap kejadian dan tiap wilayah." },
  { icon: FiAlertTriangle, title: "Peringatan dini", text: "Peringatan Waspada, Siaga, dan Awas dengan masa berlaku yang jelas." },
  { icon: FiBell, title: "Notifikasi wilayah", text: "Masyarakat menerima pemberitahuan untuk wilayah yang mereka pantau." },
  { icon: FiBarChart2, title: "Riwayat & laporan", text: "Perkembangan tercatat utuh dan bisa direkap menjadi laporan." },
];

function SearchField({ label, name, children }) {
  return (
    <div className="group relative rounded-xl px-4 py-2.5 transition duration-300 hover:bg-white/[0.06] focus-within:bg-white/[0.08]">
      <span className="block text-[11px] text-muted transition group-focus-within:text-aurora">{label}</span>
      <Select name={name} defaultValue="" bare aria-label={label} className="mt-0.5">
        {children}
      </Select>
    </div>
  );
}

function MiniStat({ label, value, dot }) {
  return (
    <div className="glass-soft rounded-2xl px-4 py-3.5 transition duration-500 hover:bg-white/[0.07]">
      <p className="flex items-center gap-2 text-xs text-muted">
        <span className={cx("h-3 w-1 rounded-full", dot)} /> {label}
      </p>
      <p className="mt-1 font-display text-3xl font-semibold"><CountUp value={value} /></p>
    </div>
  );
}

// Indikator tingkat risiko berupa 4 batang (seperti bintang rating)
function RiskMeter({ urutan, kode }) {
  const color = { rendah: "bg-risk-rendah", sedang: "bg-risk-sedang", tinggi: "bg-risk-tinggi", ekstrem: "bg-risk-ekstrem" }[kode] ?? "bg-white/30";
  return (
    <span className="flex items-center gap-1" title={`Risiko ${kode ?? "belum dinilai"}`}>
      {[1, 2, 3, 4].map((n) => (
        <span key={n} className={cx("h-1.5 w-4 rounded-full", n <= (urutan ?? 0) ? color : "bg-white/20")} />
      ))}
    </span>
  );
}

function FanCardShell({ href, children, footer }) {
  return (
    <Link href={href} className="glass-strong lift sheen group block rounded-[26px] p-2.5" draggable={false}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px]">{children}</div>
      <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-3 text-xs">{footer}</div>
    </Link>
  );
}

function KejadianCard({ k }) {
  return (
    <FanCardShell
      href={`/kejadian/${k.id}`}
      footer={
        <>
          <StatusBadge status={k.status} />
          <span className="flex items-center gap-1 text-muted"><FiClock className="h-3.5 w-3.5" /> {formatRelatif(k.waktu_kejadian)}</span>
        </>
      }
    >
      <MapThumb lat={k.latitude} lng={k.longitude} zoom={12} tint={k.kategori_kode} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#03101a] via-[#03101a]/40 to-transparent" />
      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
        <KategoriBadge kode={k.kategori_kode} nama={k.kategori_nama} />
        {k.is_simulasi && <SimulasiBadge />}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <div className="flex items-center gap-2 text-[11px] text-ink/75">
          <RiskMeter urutan={k.risiko_urutan} kode={k.risiko_kode} />
          {k.risiko_nama ? `Risiko ${k.risiko_nama}` : "Belum dinilai"}
        </div>
        <h3 className="mt-2 line-clamp-2 font-display text-lg font-semibold leading-snug">{bersihkanJudul(k.judul)}</h3>
        <p className="mt-1.5 flex items-center gap-1 text-xs text-ink/70">
          <FiMapPin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{k.kabupaten_nama.replace("Kabupaten ", "Kab. ")}</span>
        </p>
      </div>
    </FanCardShell>
  );
}

function PeringatanFanCard({ p }) {
  const hex = WARN_HEX[p.tingkat_kode] ?? "#3DDBB0";
  return (
    <FanCardShell
      href={`/peringatan/${p.id}`}
      footer={
        <>
          <span className="shrink-0 whitespace-nowrap text-muted">Berlaku s.d.</span>
          <span className="truncate text-ink/85">{p.berlaku_sampai ? formatWaktu(p.berlaku_sampai) : "diakhiri petugas"}</span>
        </>
      }
    >
      <HeroScene uid={`pw-${p.id}`} className="absolute inset-0 h-full w-full scale-[1.6]" tint={hex} />
      <div className="absolute inset-0" style={{ background: `radial-gradient(120% 70% at 50% 0%, ${hex}40, transparent 60%)` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#03101a] via-[#03101a]/50 to-transparent" />
      <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
        <PeringatanBadge kode={p.tingkat_kode} nama={p.tingkat_nama} />
        <span className="glass rounded-full p-2">
          <DisasterIcon kode={p.kategori_kode} className={cx("h-3.5 w-3.5", p.kategori_kode === "banjir" ? "text-banjir" : "text-longsor")} />
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="font-display text-4xl font-semibold uppercase tracking-wide" style={{ color: hex, textShadow: `0 0 30px ${hex}80` }}>{p.tingkat_nama}</p>
        <h3 className="mt-2 line-clamp-2 text-sm font-medium leading-snug">{bersihkanJudul(p.judul)}</h3>
        <p className="mt-1.5 line-clamp-2 flex gap-1 text-xs text-ink/70">
          <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {p.wilayah_nama}
        </p>
      </div>
    </FanCardShell>
  );
}

function WilayahCard({ w }) {
  const kode = ["rendah", "sedang", "tinggi", "ekstrem"][(w.risiko_max ?? 1) - 1];
  return (
    <FanCardShell
      href={`/peta?kabupaten=${w.id}`}
      footer={
        <>
          <RisikoBadge kode={kode} nama={RISIKO_NAMA[(w.risiko_max ?? 1) - 1]} />
          <span className="flex items-center gap-1 text-muted">Lihat di peta <FiArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" /></span>
        </>
      }
    >
      <MapThumb lat={w.latitude} lng={w.longitude} zoom={10} pin={false} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#03101a] via-[#03101a]/35 to-transparent" />
      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
        {w.banjir > 0 && <KategoriBadge kode="banjir" nama={`${w.banjir} Banjir`} />}
        {w.longsor > 0 && <KategoriBadge kode="longsor" nama={`${w.longsor} Longsor`} />}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <RiskMeter urutan={w.risiko_max} kode={kode} />
        <h3 className="mt-2 font-display text-2xl font-semibold leading-tight">{w.nama.replace("Kabupaten ", "")}</h3>
        <p className="mt-1 text-xs text-ink/70">{w.jumlah} kejadian belum selesai</p>
      </div>
    </FanCardShell>
  );
}

// Dua bulatan bertumpuk berisi pemandangan aurora (seperti foto bulat pada contoh desain)
function Orbs({ uid, hex, flip }) {
  return (
    <div className="relative h-56 w-72">
      <div
        className={cx("absolute top-0 h-48 w-48 overflow-hidden rounded-full border border-white/15 shadow-2xl transition-transform duration-700 hover:scale-105", flip ? "right-4" : "left-4")}
        style={{ boxShadow: `0 0 60px -12px ${hex}90` }}
      >
        <HeroScene uid={`${uid}-a`} className="h-full w-full scale-[1.8]" tint={hex} />
      </div>
      <div
        className={cx("absolute bottom-0 h-28 w-28 overflow-hidden rounded-full border border-white/20 shadow-2xl transition-transform duration-700 hover:scale-110", flip ? "left-6" : "right-6")}
      >
        <HeroScene uid={`${uid}-b`} className="h-full w-full scale-[2.4]" />
      </div>
    </div>
  );
}
