// Konstanta yang dipakai bersama di server dan browser.
// Class Tailwind ditulis lengkap (bukan disusun dari potongan string)
// agar Tailwind bisa mendeteksinya.

export const ROLE_LABEL = {
  admin: "Admin",
  petugas: "Petugas",
  masyarakat: "Masyarakat",
};

export const STATUS_KEJADIAN = {
  aktif: { label: "Aktif", cls: "bg-accent/15 text-accent-hover ring-accent/30" },
  penanganan: { label: "Dalam penanganan", cls: "bg-risk-sedang/15 text-risk-sedang ring-risk-sedang/30" },
  selesai: { label: "Selesai", cls: "bg-white/5 text-muted ring-white/10" },
};

export const STATUS_PERINGATAN = {
  aktif: { label: "Berlaku", cls: "bg-accent/15 text-accent-hover ring-accent/30" },
  berakhir: { label: "Berakhir", cls: "bg-white/5 text-muted ring-white/10" },
  dibatalkan: { label: "Dibatalkan", cls: "bg-white/5 text-muted ring-white/10 line-through" },
};

export const RISIKO_CLS = {
  rendah: "bg-risk-rendah/15 text-risk-rendah ring-risk-rendah/30",
  sedang: "bg-risk-sedang/15 text-risk-sedang ring-risk-sedang/30",
  tinggi: "bg-risk-tinggi/15 text-risk-tinggi ring-risk-tinggi/30",
  ekstrem: "bg-risk-ekstrem/20 text-red-400 ring-risk-ekstrem/40",
};

export const RISIKO_HEX = {
  rendah: "#22C55E",
  sedang: "#EAB308",
  tinggi: "#F97316",
  ekstrem: "#DC2626",
};

export const PERINGATAN_CLS = {
  waspada: "bg-warn-waspada/15 text-warn-waspada ring-warn-waspada/30",
  siaga: "bg-warn-siaga/15 text-warn-siaga ring-warn-siaga/30",
  awas: "bg-warn-awas/15 text-warn-awas ring-warn-awas/40",
};

export const KATEGORI_CLS = {
  banjir: "bg-banjir/15 text-banjir ring-banjir/30",
  longsor: "bg-longsor/15 text-longsor ring-longsor/30",
};

export const KATEGORI_HEX = {
  banjir: "#38BDF8",
  longsor: "#D6A15C",
};

export const AKSES_JALAN = {
  normal: "Dapat dilalui normal",
  terbatas: "Terbatas / tersendat",
  terputus: "Terputus",
};

export const KONDISI_GENANGAN = {
  meningkat: "Meningkat",
  tetap: "Tetap",
  surut: "Mulai surut",
};

export const KONDISI_LONGSOR = {
  stabil: "Stabil",
  berpotensi_susulan: "Berpotensi longsor susulan",
  bergerak: "Masih bergerak",
};

export const TIPE_NOTIFIKASI = {
  kejadian_baru: "Kejadian baru",
  kejadian_update: "Perkembangan kejadian",
  risiko: "Tingkat risiko",
  peringatan_baru: "Peringatan baru",
  peringatan_update: "Peringatan diperbarui",
  peringatan_berakhir: "Peringatan berakhir",
  sistem: "Sistem",
};

export const JENIS_RIWAYAT = {
  dibuat: "Dilaporkan",
  status: "Status berubah",
  risiko: "Tingkat risiko berubah",
  kondisi: "Kondisi diperbarui",
  wilayah: "Wilayah terdampak diperbarui",
  data: "Data diperbarui",
  foto: "Dokumentasi",
  penanganan: "Penanganan",
  dampak: "Data dampak",
  arsip: "Diarsipkan",
  pulih: "Dipulihkan",
};

// Pesan singkat setelah redirect (?pesan=kode). Hanya kode yang terdaftar yang ditampilkan.
export const FLASH = {
  dibuat: "Data berhasil disimpan.",
  diperbarui: "Perubahan berhasil disimpan.",
  diarsipkan: "Kejadian diarsipkan. Riwayatnya tetap tersimpan.",
  dipulihkan: "Kejadian dipulihkan.",
  dihapus: "Data berhasil dihapus.",
  masuk: "Berhasil masuk. Selamat datang!",
  keluar: "Anda telah keluar.",
  terdaftar: "Akun berhasil dibuat. Atur wilayah pantauan Anda di bawah.",
  "foto-dihapus": "Foto dokumentasi dihapus.",
  "penanganan-dihapus": "Catatan penanganan dihapus.",
  "tidak-diizinkan": "Anda tidak memiliki hak untuk mengubah data ini.",
};

// Jenis upaya penanganan di lapangan
export const JENIS_PENANGANAN = {
  kaji_cepat: "Kaji cepat",
  evakuasi: "Evakuasi",
  pengungsian: "Pengungsian & posko",
  logistik: "Bantuan logistik",
  kesehatan: "Layanan kesehatan",
  pembersihan: "Pembersihan material",
  perbaikan_darurat: "Perbaikan darurat",
  pengalihan_jalan: "Penutupan / pengalihan jalan",
  koordinasi: "Koordinasi",
  lainnya: "Lainnya",
};

// Tahap foto dokumentasi, mengikuti jenis laporan Tim Reaksi Cepat (TRC) BPBD:
// laporan awal saat tiba di lokasi, laporan perkembangan, dan laporan akhir.
export const TAHAP_DOKUMENTASI = {
  kaji_cepat: { label: "Kondisi awal", keterangan: "Foto saat tim tiba dan melakukan kaji cepat: lokasi, genangan/longsoran, dan kerusakan." },
  penanganan: { label: "Penanganan", keterangan: "Foto upaya di lapangan: evakuasi, posko, logistik, kesehatan, alat berat." },
  pemulihan: { label: "Pemulihan", keterangan: "Foto kondisi setelah penanganan: air surut, jalan dibuka, pembersihan." },
};

// Batas unggahan foto dokumentasi
export const MAKS_FOTO_PER_UNGGAH = 5;
export const MAKS_UKURAN_FOTO_MB = 5;

export const PER_PAGE = 10;
