// Aturan sederhana untuk membantu petugas menentukan tingkat risiko (keperluan simulasi).
// Ini bukan metode penilaian resmi BNPB/BPBD. Petugas tetap memilih tingkat risiko akhir.

export const DASAR_PENILAIAN_KEJADIAN = [
  "Banjir: ketinggian air < 30 cm = Rendah, 30–69 cm = Sedang, 70–149 cm = Tinggi, ≥ 150 cm = Ekstrem.",
  "Banjir: naik satu tingkat bila akses jalan terputus (maksimal Ekstrem).",
  "Longsor: kondisi stabil = Rendah, berpotensi susulan = Tinggi, masih bergerak = Ekstrem.",
  "Longsor: minimal Sedang bila luas ≥ 0,5 ha, minimal Tinggi bila akses jalan terputus.",
];

export const DASAR_PENILAIAN_WILAYAH = [
  "Jumlah kejadian 12 bulan terakhir pada data SIAGA: 0 = Rendah, 1–2 = Sedang, 3–4 = Tinggi, ≥ 5 = Ekstrem.",
  "Dinaikkan mengikuti tingkat risiko tertinggi dari kejadian yang belum selesai di wilayah tersebut.",
  "Petugas/admin dapat menyesuaikan dengan alasan tertulis (faktor) yang tercatat di riwayat.",
];

const KODE = ["rendah", "sedang", "tinggi", "ekstrem"];

export function saranRisikoKejadian({ jenis, ketinggianAir, aksesJalan, kondisiLongsor, luasHa }) {
  const alasan = [];
  let level = 0;

  if (jenis === "banjir") {
    const tinggi = Number(ketinggianAir);
    if (ketinggianAir === "" || ketinggianAir == null || Number.isNaN(tinggi)) return null;
    level = tinggi >= 150 ? 3 : tinggi >= 70 ? 2 : tinggi >= 30 ? 1 : 0;
    alasan.push(`ketinggian air ${tinggi} cm`);
    if (aksesJalan === "terputus") {
      level = Math.min(level + 1, 3);
      alasan.push("akses jalan terputus");
    }
  } else if (jenis === "longsor") {
    if (!kondisiLongsor) return null;
    level = { stabil: 0, berpotensi_susulan: 2, bergerak: 3 }[kondisiLongsor] ?? 0;
    alasan.push(`kondisi ${kondisiLongsor.replace("_", " ")}`);
    if (Number(luasHa) >= 0.5 && level < 1) {
      level = 1;
      alasan.push("luas ≥ 0,5 ha");
    }
    if (aksesJalan === "terputus" && level < 2) {
      level = 2;
      alasan.push("akses jalan terputus");
    }
  } else {
    return null;
  }

  return { kode: KODE[level], alasan: alasan.join(", ") };
}

export function saranRisikoWilayah(jumlah12Bulan, urutanRisikoAktif = 0) {
  const n = Number(jumlah12Bulan) || 0;
  const dariJumlah = n === 0 ? 1 : n <= 2 ? 2 : n <= 4 ? 3 : 4;
  const urutan = Math.max(dariJumlah, Number(urutanRisikoAktif) || 0);
  return KODE[urutan - 1];
}
