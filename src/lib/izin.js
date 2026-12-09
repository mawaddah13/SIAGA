// Alasan sebuah tombol tidak bisa dipakai oleh pengguna saat ini (atau null bila boleh).

const singkat = (nama) => (nama ?? "wilayah lain").replace("Kabupaten ", "Kab. ");

export function alasanKelolaWilayah(user, { kabupatenId, kabupatenNama, diarsipkan = false } = {}) {
  if (!user) return "Masuk sebagai petugas atau admin untuk mengubah data.";
  if (user.role === "masyarakat") return "Akun masyarakat hanya dapat melihat data.";
  if (diarsipkan) return "Kejadian ini diarsipkan. Admin perlu memulihkannya terlebih dahulu.";
  if (user.role === "admin") return null;
  if (Number(user.kabupaten_id) === Number(kabupatenId)) return null;
  return `Data ini milik ${singkat(kabupatenNama)}. Anda petugas ${singkat(user.kabupaten_nama)}, jadi hanya dapat mengubah data di wilayah tugas Anda.`;
}

export function alasanAdminSaja(user, tindakan = "Tindakan ini") {
  if (user?.role === "admin") return null;
  return `${tindakan} hanya dapat dilakukan oleh admin agar riwayat data tetap terjaga.`;
}

// Peringatan yang mencakup beberapa wilayah hanya boleh diubah petugas bila semua wilayahnya miliknya
export function alasanKelolaPeringatan(user, wilayahIds = [], wilayahNama = "") {
  if (!user || user.role === "masyarakat") return "Akun masyarakat hanya dapat melihat data.";
  if (user.role === "admin") return null;
  if (wilayahIds.length > 0 && wilayahIds.every((id) => Number(id) === Number(user.kabupaten_id))) return null;
  return `Peringatan ini mencakup ${wilayahNama || "wilayah lain"}. Petugas hanya dapat mengubah peringatan yang seluruh wilayahnya berada di wilayah tugasnya (${singkat(user.kabupaten_nama)}).`;
}
