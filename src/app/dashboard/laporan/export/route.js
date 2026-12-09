// Ekspor laporan ke CSV (bisa dibuka di Excel/Google Sheets).
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { parseKejadianFilters, buildKejadianWhere } from "@/lib/filters";
import { getPerKabupaten } from "@/lib/data/stats";
import { kodeKejadian } from "@/lib/format";
import { STATUS_KEJADIAN } from "@/lib/constants";

// Pemisah ";" agar langsung terbaca per kolom di Excel berbahasa Indonesia
const SEP = ";";
const cell = (v) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Cegah formula injection (=, +, -, @) dan bungkus tanda kutip
  const safe = /^[=+@]|^-(?!\d)/.test(s) ? `'${s}` : s;
  return `"${safe.replaceAll('"', '""')}"`;
};
const toCsv = (header, rows) => "﻿" + [header, ...rows].map((r) => r.map(cell).join(SEP)).join("\r\n");

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user || !["admin", "petugas"].includes(user.role)) {
    return new Response("Tidak diizinkan", { status: 401 });
  }

  const sp = Object.fromEntries(new URL(request.url).searchParams);
  const f = { ...parseKejadianFilters(sp), arsip: false };
  const tanggal = new Date().toISOString().slice(0, 10);

  let csv;
  let filename;
  if (sp.jenis === "ringkasan") {
    const rows = await getPerKabupaten(f, { limit: 24, includeZero: true });
    csv = toCsv(
      ["Kabupaten/Kota", "Total", "Banjir", "Tanah Longsor", "Belum selesai"],
      rows.map((r) => [r.nama, r.jumlah, r.banjir, r.longsor, r.berjalan])
    );
    filename = `siaga-ringkasan-${tanggal}.csv`;
  } else {
    const { where, params } = buildKejadianWhere(f);
    const { rows } = await query(
      `SELECT k.id, kt.nama AS jenis, k.judul, kb.nama AS kabupaten, kc.nama AS kecamatan, k.desa_kelurahan,
              k.latitude, k.longitude,
              TO_CHAR(k.waktu_kejadian AT TIME ZONE 'Asia/Makassar', 'YYYY-MM-DD HH24:MI') AS waktu,
              tr.nama AS risiko, k.status, k.wilayah_terdampak, u.nama AS pencatat,
              CASE WHEN k.is_simulasi THEN 'Ya' ELSE 'Tidak' END AS simulasi
       FROM kejadian k
       JOIN kategori_bencana kt ON kt.id = k.kategori_id
       JOIN tingkat_risiko tr   ON tr.id = k.tingkat_risiko_id
       JOIN kabupaten kb        ON kb.id = k.kabupaten_id
       JOIN kecamatan kc        ON kc.id = k.kecamatan_id
       JOIN users u             ON u.id = k.created_by
       WHERE ${where}
       ORDER BY k.waktu_kejadian DESC
       LIMIT 5000`,
      params
    );
    csv = toCsv(
      ["ID", "Jenis", "Nama kejadian", "Kabupaten/Kota", "Kecamatan", "Desa/Kelurahan", "Latitude", "Longitude",
       "Waktu (WITA)", "Tingkat risiko", "Status", "Wilayah terdampak", "Pencatat", "Data simulasi"],
      rows.map((r) => [kodeKejadian(r.id), r.jenis, r.judul, r.kabupaten, r.kecamatan, r.desa_kelurahan, r.latitude, r.longitude,
        r.waktu, r.risiko, STATUS_KEJADIAN[r.status]?.label, r.wilayah_terdampak, r.pencatat, r.simulasi])
    );
    filename = `siaga-kejadian-${tanggal}.csv`;
  }

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
