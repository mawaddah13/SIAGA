import crypto from "node:crypto";
import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";

export const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
export const MAX_FOTO_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Memeriksa isi awal file (magic bytes) agar file bukan gambar tidak bisa menyamar.
function looksLikeImage(buffer, ext) {
  if (ext === "jpg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (ext === "png") return buffer.subarray(0, 4).toString("hex") === "89504e47";
  if (ext === "webp") {
    return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
  }
  return false;
}

export function hasFile(file) {
  return file && typeof file === "object" && typeof file.arrayBuffer === "function" && file.size > 0;
}

// Mengembalikan pesan error, atau null bila file valid.
export function checkFoto(file) {
  if (!hasFile(file)) return null;
  if (!ALLOWED[file.type]) return "Format foto harus JPG, JPEG, PNG, atau WEBP.";
  if (file.size > MAX_FOTO_BYTES) return "Ukuran foto maksimal 5 MB.";
  return null;
}

export async function saveFoto(file, folder = "kejadian") {
  const ext = ALLOWED[file.type];
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(buffer, ext)) throw new Error("FOTO_TIDAK_VALID");

  const dir = path.join(UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });
  const filename = `${crypto.randomUUID()}.${ext}`; // nama file unik
  await writeFile(path.join(dir, filename), buffer);
  return `${folder}/${filename}`;
}

// Memeriksa sekumpulan foto dari satu input (input file dengan atribut multiple).
export function checkFotoList(files, { max = 5 } = {}) {
  const list = files.filter(hasFile);
  if (list.length > max) return { error: `Maksimal ${max} foto sekali unggah.`, files: [] };
  for (const f of list) {
    const e = checkFoto(f);
    if (e) return { error: `${f.name}: ${e}`, files: [] };
  }
  return { error: null, files: list };
}

// Menyimpan beberapa foto sekaligus. Jika satu gagal, yang sudah tersimpan dihapus lagi.
export async function saveFotoList(files, folder = "dokumentasi") {
  const saved = [];
  try {
    for (const f of files) saved.push(await saveFoto(f, folder));
    return saved;
  } catch (error) {
    await Promise.all(saved.map((p) => deleteFoto(p)));
    throw error;
  }
}

export async function deleteFoto(relativePath) {
  if (!relativePath) return;
  const full = resolveUploadPath(relativePath.split("/"));
  if (full) await unlink(full).catch(() => {});
}

export function resolveUploadPath(segments) {
  if (!Array.isArray(segments) || segments.length !== 2) return null;
  const [folder, file] = segments;
  if (!/^[a-z]+$/.test(folder) || !/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(file)) return null;
  return path.join(UPLOAD_ROOT, folder, file);
}
