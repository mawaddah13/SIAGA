// Fungsi format tampilan. Semua waktu ditampilkan dalam WITA (Asia/Makassar).
const TZ = "Asia/Makassar";

export function formatTanggal(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: TZ }).format(new Date(value));
}

export function formatWaktu(value) {
  if (!value) return "-";
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: TZ,
    }).format(new Date(value)) + " WITA"
  );
}

export function formatRelatif(value) {
  if (!value) return "-";
  const diff = (Date.now() - new Date(value).getTime()) / 1000;
  if (diff < 60) return "baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} hari lalu`;
  return formatTanggal(value);
}

export function formatAngka(value, digits = 0) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: digits }).format(Number(value) || 0);
}

export function kodeKejadian(id) {
  return `KJD-${String(id).padStart(5, "0")}`;
}

export function kodePeringatan(id) {
  return `PRG-${String(id).padStart(4, "0")}`;
}

// Mengubah Date menjadi nilai untuk <input type="datetime-local"> dalam WITA.
export function toInputWaktu(value) {
  const date = value ? new Date(value) : new Date();
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: TZ,
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return `${parts.year}-${parts.month}-${parts.day}T${hour}:${parts.minute}`;
}

// Nilai dari <input type="date"> untuk hari ini (WITA).
export function hariIniWita() {
  return toInputWaktu(new Date()).slice(0, 10);
}
