// Tampilan data dampak dan catatan penanganan sebuah kejadian
import {
  FiUsers, FiHome, FiHeart, FiAlertTriangle, FiMapPin, FiPackage, FiClipboard, FiTruck, FiActivity, FiTrash2,
  FiTool, FiNavigation, FiMessageCircle, FiMoreHorizontal, FiShield,
} from "react-icons/fi";
import { LihatFoto } from "./Galeri";
import { Card, EmptyState, btn, cx, reveal } from "./ui";
import { ConfirmSubmit } from "./client";
import { Locked } from "./Kontrol";
import { formatWaktu, formatAngka } from "@/lib/format";
import { JENIS_PENANGANAN } from "@/lib/constants";
import { hapusPenanganan } from "@/actions/lapangan";

export const IKON_PENANGANAN = {
  kaji_cepat: FiClipboard, evakuasi: FiShield, pengungsian: FiHome, logistik: FiPackage, kesehatan: FiHeart,
  pembersihan: FiTruck, perbaikan_darurat: FiTool, pengalihan_jalan: FiNavigation, koordinasi: FiMessageCircle, lainnya: FiMoreHorizontal,
};

function Angka({ label, value, sub, icon: Icon, tone = "text-ink", order = 0 }) {
  return (
    <div {...reveal(order, "", 60)} className="glass-soft rounded-2xl p-4">
      <p className="flex items-center gap-2 text-xs text-muted">
        {Icon && <Icon className="h-3.5 w-3.5" />} {label}
      </p>
      <p className={cx("mt-1.5 font-display text-2xl font-semibold tabular-nums", tone)}>{formatAngka(value ?? 0)}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  );
}

// dampak
export function DampakPanel({ dampak, kategori }) {
  if (!dampak) {
    return (
      <Card className="p-6">
        <h2 className="font-display text-xl font-semibold">Dampak</h2>
        <p className="mt-2 text-sm text-muted">Data dampak belum dilaporkan petugas.</p>
      </Card>
    );
  }
  const d = dampak;
  const korban = d.meninggal + d.hilang + d.luka;
  const rumahRusak = d.rumah_rusak_ringan + d.rumah_rusak_sedang + d.rumah_rusak_berat;
  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-xl font-semibold">Dampak</h2>
        <p className="text-xs text-muted">Diperbarui {formatWaktu(d.updated_at)}{d.pengubah_nama ? ` · ${d.pengubah_nama}` : ""}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Angka order={0} icon={FiUsers} label="Warga terdampak" value={d.terdampak_jiwa} sub={`${formatAngka(d.terdampak_kk)} KK`} />
        <Angka order={1} icon={FiHome} label="Mengungsi" value={d.mengungsi_jiwa} sub="jiwa" tone={d.mengungsi_jiwa > 0 ? "text-warn-siaga" : "text-ink"} />
        <Angka
          order={2}
          icon={FiHeart}
          label="Korban jiwa & luka"
          value={korban}
          sub={`${d.meninggal} meninggal · ${d.hilang} hilang · ${d.luka} luka`}
          tone={d.meninggal + d.hilang > 0 ? "text-red-300" : "text-ink"}
        />
        {kategori === "banjir" ? (
          <Angka order={3} icon={FiHome} label="Rumah terendam" value={d.rumah_terendam} sub={rumahRusak ? `${formatAngka(rumahRusak)} rumah rusak` : "tidak ada rumah rusak"} />
        ) : (
          <Angka order={3} icon={FiHome} label="Rumah rusak" value={rumahRusak} sub={`${d.rumah_rusak_berat} berat · ${d.rumah_rusak_sedang} sedang · ${d.rumah_rusak_ringan} ringan`} />
        )}
      </div>
      {(d.posko_pengungsian || d.fasilitas_umum || d.kebutuhan_mendesak) && (
        <dl className="mt-4 grid gap-3 md:grid-cols-3">
          {d.posko_pengungsian && <Info icon={FiMapPin} label="Posko pengungsian" value={d.posko_pengungsian} />}
          {d.fasilitas_umum && <Info icon={FiAlertTriangle} label="Fasilitas umum terdampak" value={d.fasilitas_umum} />}
          {d.kebutuhan_mendesak && <Info icon={FiPackage} label="Kebutuhan mendesak" value={d.kebutuhan_mendesak} highlight />}
        </dl>
      )}
    </Card>
  );
}

function Info({ icon: Icon, label, value, highlight }) {
  return (
    <div className={cx("rounded-2xl p-4", highlight ? "border border-warn-siaga/30 bg-warn-siaga/[0.07]" : "glass-soft")}>
      <dt className={cx("flex items-center gap-2 text-xs", highlight ? "text-warn-siaga" : "text-muted")}>
        <Icon className="h-3.5 w-3.5" /> {label}
      </dt>
      <dd className="mt-1.5 text-sm leading-relaxed">{value}</dd>
    </div>
  );
}

// penanganan
// kelola: { boleh: boolean, alasan: string } — tombol hapus tampil terkunci bila tidak boleh
export function PenangananList({ items, foto = [], kelola }) {
  return (
    <Card id="penanganan" className="scroll-mt-28 p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-xl font-semibold">Penanganan di lapangan</h2>
        <p className="text-xs text-muted">{items.length} catatan</p>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={FiActivity} title="Belum ada catatan penanganan" description="Upaya seperti kaji cepat, evakuasi, dan distribusi bantuan akan tampil di sini." />
      ) : (
        <ol className="relative mt-5 space-y-4 before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-px before:bg-white/10">
          {items.map((p, i) => {
            const Icon = IKON_PENANGANAN[p.jenis] ?? FiActivity;
            return (
              <li key={p.id} className="relative flex gap-4" {...reveal(Math.min(i, 6), "", 60)}>
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-aurora/30 bg-[#0b2626] text-aurora">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="glass-soft min-w-0 flex-1 rounded-2xl p-4 transition duration-300 hover:bg-white/[0.06]">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{JENIS_PENANGANAN[p.jenis] ?? p.jenis}</p>
                      <p className="text-xs text-muted">{formatWaktu(p.waktu)}</p>
                    </div>
                    {kelola && (
                      kelola.boleh ? (
                        <ConfirmSubmit
                          action={hapusPenanganan}
                          fields={{ id: p.id }}
                          title="Hapus catatan penanganan?"
                          message="Catatan beserta fotonya dihapus. Penghapusan ini dicatat di riwayat."
                          confirmText="Hapus"
                          className={cx(btn.small, "text-red-200 hover:border-red-400/40")}
                        >
                          <FiTrash2 className="h-3 w-3" /> Hapus
                        </ConfirmSubmit>
                      ) : (
                        <Locked reason={kelola.alasan}>Hapus</Locked>
                      )
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink/85">{p.uraian}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-ink/80">{p.pelaksana}</span>
                    {p.user_nama && <span className="text-muted">Dicatat oleh {p.user_nama}</span>}
                  </div>
                  <LihatFoto items={foto.filter((f) => f.penanganan_id === p.id)} kelola={kelola} />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
