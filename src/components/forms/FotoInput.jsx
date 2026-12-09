"use client";
import { useEffect, useRef, useState } from "react";
import { FiUploadCloud, FiX } from "react-icons/fi";
import { Field, cx } from "../ui";
import { MAKS_FOTO_PER_UNGGAH, MAKS_UKURAN_FOTO_MB } from "@/lib/constants";

const JENIS_FILE = ["image/jpeg", "image/png", "image/webp"];

// Input banyak foto dengan pratinjau dan tombol hapus per foto
export function FotoInput({ name = "foto", error, wajib = false, label = "Foto" }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [pesan, setPesan] = useState(null);
  const [seret, setSeret] = useState(false);

  // URL pratinjau dibuat per file dan dibersihkan saat tidak dipakai
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    const u = files.map((f) => URL.createObjectURL(f));
    setUrls(u);
    return () => u.forEach((x) => URL.revokeObjectURL(x));
  }, [files]);

  // Menyamakan isi <input type="file"> dengan daftar file agar ikut terkirim di FormData
  const sinkron = (list) => {
    const dt = new DataTransfer();
    list.forEach((f) => dt.items.add(f));
    if (inputRef.current) inputRef.current.files = dt.files;
    setFiles(list);
  };

  const tambah = (baru) => {
    const ok = [];
    let msg = null;
    for (const f of baru) {
      if (!JENIS_FILE.includes(f.type)) msg = `${f.name}: format harus JPG, PNG, atau WEBP.`;
      else if (f.size > MAKS_UKURAN_FOTO_MB * 1024 * 1024) msg = `${f.name}: ukuran maksimal ${MAKS_UKURAN_FOTO_MB} MB.`;
      else ok.push(f);
    }
    let gabung = [...files, ...ok];
    if (gabung.length > MAKS_FOTO_PER_UNGGAH) {
      msg = `Maksimal ${MAKS_FOTO_PER_UNGGAH} foto sekali unggah.`;
      gabung = gabung.slice(0, MAKS_FOTO_PER_UNGGAH);
    }
    setPesan(msg);
    sinkron(gabung);
  };

  return (
    <Field label={label} name={name} required={wajib} error={error ?? pesan} hint={`JPG, PNG, atau WEBP · maks. ${MAKS_UKURAN_FOTO_MB} MB per foto · hingga ${MAKS_FOTO_PER_UNGGAH} foto`}>
      <label
        htmlFor={`${name}-input`}
        onDragOver={(e) => {
          e.preventDefault();
          setSeret(true);
        }}
        onDragLeave={() => setSeret(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSeret(false);
          tambah([...e.dataTransfer.files]);
        }}
        className={cx(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-6 text-center text-sm transition",
          seret ? "border-aurora/70 bg-aurora/10" : "border-white/20 bg-white/[0.03] hover:border-aurora/50 hover:bg-white/[0.06]"
        )}
      >
        <FiUploadCloud className="h-6 w-6 text-aurora" />
        <span>Klik untuk memilih foto, atau seret foto ke sini</span>
        <span className="text-xs text-muted">{files.length ? `${files.length} foto dipilih` : "Belum ada foto dipilih"}</span>
      </label>
      <input
        ref={inputRef}
        id={`${name}-input`}
        name={name}
        type="file"
        multiple
        accept={JENIS_FILE.join(",")}
        className="sr-only"
        onChange={(e) => {
          const baru = [...e.target.files];
          e.target.value = "";
          tambah(baru);
        }}
      />
      {files.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="group relative overflow-hidden rounded-xl border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {urls[i] && <img src={urls[i]} alt="" className="aspect-square w-full object-cover" />}
              <button
                type="button"
                onClick={() => sinkron(files.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-red-600"
                aria-label={`Batalkan ${f.name}`}
              >
                <FiX className="h-3.5 w-3.5" />
              </button>
              <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1.5 py-0.5 text-[10px]">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}
