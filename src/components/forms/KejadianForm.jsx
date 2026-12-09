"use client";
// Formulir tambah/ubah kejadian bencana.
// - Kecamatan otomatis menyesuaikan kabupaten/kota yang dipilih.
// - Koordinat bisa diisi manual, dipilih dengan klik di peta, atau dari lokasi perangkat.
// - Kolom tambahan menyesuaikan jenis bencana (banjir / tanah longsor).
import { useMemo, useState } from "react";
import Link from "next/link";
import { FiCrosshair, FiInfo, FiZap } from "react-icons/fi";
import MapView from "../MapView";
import { useServerForm, SubmitButton, ActionToast } from "../client";
import { Field, inputCls, btn, cx, RisikoBadge } from "../ui";
import { saranRisikoKejadian, DASAR_PENILAIAN_KEJADIAN } from "@/lib/risiko";
import { inSulsel } from "@/lib/geo";
import Select from "@/components/Select";
import { FotoInput } from "./FotoInput";


export default function KejadianForm({ action, refs, initial = null, user, defaultWaktu, cancelHref = "/dashboard/kejadian" }) {
  const { state, pending, onSubmit, errors } = useServerForm(action);
  const isPetugas = user.role === "petugas";

  const [kategori, setKategori] = useState(initial?.kategori_kode ?? "banjir");
  const [kabupatenId, setKabupatenId] = useState(String(initial?.kabupaten_id ?? (isPetugas ? user.kabupaten_id : "")));
  const [kecamatanId, setKecamatanId] = useState(String(initial?.kecamatan_id ?? ""));
  const [lat, setLat] = useState(initial?.latitude != null ? String(initial.latitude) : "");
  const [lng, setLng] = useState(initial?.longitude != null ? String(initial.longitude) : "");
  const [risiko, setRisiko] = useState(initial?.risiko_kode ?? "");
  const [tinggiAir, setTinggiAir] = useState(initial?.ketinggian_air_cm ?? "");
  const [akses, setAkses] = useState(initial?.akses_jalan ?? "");
  const [kondisiLongsor, setKondisiLongsor] = useState(initial?.kondisi_longsoran ?? "");
  const [luas, setLuas] = useState(initial?.luas_terdampak_ha ?? "");
  const [focusRequest, setFocusRequest] = useState(null);
  const [geoMsg, setGeoMsg] = useState(null);

  const kecamatanList = useMemo(
    () => refs.kecamatan.filter((k) => String(k.kabupaten_id) === kabupatenId),
    [refs.kecamatan, kabupatenId]
  );
  const kabupatenOptions = isPetugas ? refs.kabupaten.filter((k) => k.id === user.kabupaten_id) : refs.kabupaten;
  const saran = saranRisikoKejadian({ jenis: kategori, ketinggianAir: tinggiAir, aksesJalan: akses, kondisiLongsor, luasHa: luas });

  const pick = lat !== "" && lng !== "" && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng))
    ? { lat: Number(lat), lng: Number(lng) }
    : null;
  const initialFocus = useMemo(() => {
    if (initial?.latitude) return { lat: initial.latitude, lng: initial.longitude, zoom: 12 };
    const kab = refs.kabupaten.find((k) => String(k.id) === String(kabupatenId));
    return kab ? { lat: kab.latitude, lng: kab.longitude, zoom: 10 } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeKabupaten = (value) => {
    setKabupatenId(value);
    setKecamatanId("");
    const kab = refs.kabupaten.find((k) => String(k.id) === value);
    if (kab) setFocusRequest({ lat: kab.latitude, lng: kab.longitude, zoom: 10, key: Date.now() });
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return setGeoMsg("Perangkat tidak mendukung deteksi lokasi.");
    setGeoMsg("Mendeteksi lokasi...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (!inSulsel(latitude, longitude)) return setGeoMsg("Lokasi Anda berada di luar Sulawesi Selatan.");
        setLat(latitude.toFixed(6));
        setLng(longitude.toFixed(6));
        setFocusRequest({ lat: latitude, lng: longitude, zoom: 14, key: Date.now() });
        setGeoMsg(null);
      },
      () => setGeoMsg("Izin lokasi ditolak atau lokasi tidak tersedia."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const err = (name) => errors[name];
  const inv = (name) => (errors[name] ? "true" : undefined);

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <ActionToast state={state} />
      {initial && <input type="hidden" name="id" value={initial.id} />}

      {/* ---------- Informasi utama ---------- */}
      <Section title="Informasi kejadian" description="Data wajib ditandai dengan *.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Jenis bencana" name="kategori" required error={err("kategori")} className="sm:col-span-2">
            <div className="grid grid-cols-2 gap-2">
              {[
                ["banjir", "Banjir", "border-banjir/60 bg-banjir/10 text-banjir"],
                ["longsor", "Tanah longsor", "border-longsor/60 bg-longsor/10 text-longsor"],
              ].map(([value, label, activeCls]) => (
                <label
                  key={value}
                  className={cx(
                    "flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition",
                    kategori === value ? activeCls : "border-line text-muted hover:border-white/25"
                  )}
                >
                  <input type="radio" name="kategori" value={value} checked={kategori === value} onChange={() => setKategori(value)} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </Field>
          <Field label="Nama/judul kejadian" name="judul" required error={err("judul")} className="sm:col-span-2">
            <input id="judul" name="judul" defaultValue={initial?.judul} maxLength={200} className={inputCls} aria-invalid={inv("judul")} placeholder="Contoh: Banjir di Kelurahan Sungguminasa" />
          </Field>
          <Field label="Waktu kejadian (WITA)" name="waktu_kejadian" required error={err("waktu_kejadian")}>
            <input id="waktu_kejadian" type="datetime-local" name="waktu_kejadian" defaultValue={defaultWaktu} className={inputCls} aria-invalid={inv("waktu_kejadian")} />
          </Field>
          <Field label="Status kejadian" name="status" required error={err("status")}>
            <Select id="status" name="status" defaultValue={initial?.status ?? "aktif"} className={inputCls}>
              <option value="aktif">Aktif</option>
              <option value="penanganan">Dalam penanganan</option>
              <option value="selesai">Selesai</option>
            </Select>
          </Field>
          <Field label="Deskripsi kondisi" name="deskripsi" required error={err("deskripsi")} className="sm:col-span-2">
            <textarea id="deskripsi" name="deskripsi" rows={4} defaultValue={initial?.deskripsi} className={inputCls} aria-invalid={inv("deskripsi")} placeholder="Jelaskan kondisi di lokasi kejadian..." />
          </Field>
        </div>
      </Section>

      {/* ---------- Lokasi ---------- */}
      <Section title="Lokasi kejadian" description="Provinsi Sulawesi Selatan. Klik peta untuk mengisi koordinat.">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <Field label="Kabupaten/kota" name="kabupaten_id" required error={err("kabupaten_id")}>
              <Select id="kabupaten_id" name="kabupaten_id" value={kabupatenId} onChange={(e) => changeKabupaten(e.target.value)} className={inputCls} aria-invalid={inv("kabupaten_id")}>
                {!isPetugas && <option value="">Pilih kabupaten/kota</option>}
                {kabupatenOptions.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </Select>
            </Field>
            <Field label="Kecamatan" name="kecamatan_id" required error={err("kecamatan_id")}>
              <Select id="kecamatan_id" name="kecamatan_id" value={kecamatanId} onChange={(e) => setKecamatanId(e.target.value)} className={inputCls} disabled={!kabupatenId} aria-invalid={inv("kecamatan_id")}>
                <option value="">{kabupatenId ? "Pilih kecamatan" : "Pilih kabupaten dahulu"}</option>
                {kecamatanList.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </Select>
            </Field>
            <Field label="Desa/kelurahan" name="desa_kelurahan" error={err("desa_kelurahan")} hint="Opsional">
              <input id="desa_kelurahan" name="desa_kelurahan" defaultValue={initial?.desa_kelurahan ?? ""} className={inputCls} />
            </Field>
            <Field label="Alamat/keterangan lokasi" name="alamat" error={err("alamat")} hint="Opsional">
              <input id="alamat" name="alamat" defaultValue={initial?.alamat ?? ""} className={inputCls} />
            </Field>
            <Field label="Latitude" name="latitude" required error={err("latitude")}>
              <input id="latitude" name="latitude" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} className={inputCls} aria-invalid={inv("latitude")} placeholder="-5.205000" />
            </Field>
            <Field label="Longitude" name="longitude" required error={err("longitude")}>
              <input id="longitude" name="longitude" inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} className={inputCls} aria-invalid={inv("longitude")} placeholder="119.455000" />
            </Field>
            <div className="sm:col-span-2">
              <button type="button" onClick={useMyLocation} className={btn.secondary}>
                <FiCrosshair className="h-4 w-4" /> Gunakan lokasi saya
              </button>
              {geoMsg && <p className="mt-2 text-xs text-muted">{geoMsg}</p>}
            </div>
          </div>
          <MapView
            className="h-[340px]"
            initialFocus={initialFocus}
            focusRequest={focusRequest}
            pick={pick}
            onPick={({ lat: la, lng: ln }) => {
              setLat(String(la));
              setLng(String(ln));
            }}
            showLegend={false}
          />
        </div>
      </Section>

      {/* ---------- Detail sesuai jenis bencana ---------- */}
      <Section
        title={kategori === "banjir" ? "Detail banjir" : "Detail tanah longsor"}
        description="Tidak wajib. Isi jika informasinya sudah tersedia."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kategori === "banjir" ? (
            <>
              <Field label="Ketinggian air (cm)" name="ketinggian_air_cm" error={err("ketinggian_air_cm")}>
                <input id="ketinggian_air_cm" name="ketinggian_air_cm" type="number" min={0} max={2000} value={tinggiAir} onChange={(e) => setTinggiAir(e.target.value)} className={inputCls} aria-invalid={inv("ketinggian_air_cm")} />
              </Field>
              <Field label="Kondisi genangan" name="kondisi_genangan" error={err("kondisi_genangan")}>
                <Select id="kondisi_genangan" name="kondisi_genangan" defaultValue={initial?.kondisi_genangan ?? ""} className={inputCls}>
                  <option value="">-</option>
                  <option value="meningkat">Meningkat</option>
                  <option value="tetap">Tetap</option>
                  <option value="surut">Mulai surut</option>
                </Select>
              </Field>
              <Field label="Jumlah wilayah terdampak" name="jumlah_wilayah_terdampak" error={err("jumlah_wilayah_terdampak")} hint="Desa/kelurahan/dusun">
                <input id="jumlah_wilayah_terdampak" name="jumlah_wilayah_terdampak" type="number" min={0} defaultValue={initial?.jumlah_wilayah_terdampak ?? ""} className={inputCls} />
              </Field>
            </>
          ) : (
            <>
              <Field label="Kondisi longsoran" name="kondisi_longsoran" error={err("kondisi_longsoran")}>
                <Select id="kondisi_longsoran" name="kondisi_longsoran" value={kondisiLongsor} onChange={(e) => setKondisiLongsor(e.target.value)} className={inputCls}>
                  <option value="">-</option>
                  <option value="stabil">Stabil</option>
                  <option value="berpotensi_susulan">Berpotensi longsor susulan</option>
                  <option value="bergerak">Masih bergerak</option>
                </Select>
              </Field>
              <Field label="Material longsoran" name="material" error={err("material")} hint="Mis. tanah, batu, pohon">
                <input id="material" name="material" defaultValue={initial?.material ?? ""} className={inputCls} />
              </Field>
            </>
          )}
          <Field label="Luas area terdampak (ha)" name="luas_terdampak_ha" error={err("luas_terdampak_ha")}>
            <input id="luas_terdampak_ha" name="luas_terdampak_ha" type="number" step="0.01" min={0} value={luas} onChange={(e) => setLuas(e.target.value)} className={inputCls} aria-invalid={inv("luas_terdampak_ha")} />
          </Field>
          <Field label="Kondisi akses jalan" name="akses_jalan" error={err("akses_jalan")}>
            <Select id="akses_jalan" name="akses_jalan" value={akses} onChange={(e) => setAkses(e.target.value)} className={inputCls}>
              <option value="">-</option>
              <option value="normal">Dapat dilalui normal</option>
              <option value="terbatas">Terbatas / tersendat</option>
              <option value="terputus">Terputus</option>
            </Select>
          </Field>
          {kategori === "banjir" ? (
            <Field label="Dampak terhadap masyarakat" name="dampak_masyarakat" className="sm:col-span-2 lg:col-span-3">
              <textarea id="dampak_masyarakat" name="dampak_masyarakat" rows={2} defaultValue={initial?.dampak_masyarakat ?? ""} className={inputCls} />
            </Field>
          ) : (
            <Field label="Dampak terhadap wilayah sekitar" name="dampak_sekitar" className="sm:col-span-2 lg:col-span-3">
              <textarea id="dampak_sekitar" name="dampak_sekitar" rows={2} defaultValue={initial?.dampak_sekitar ?? ""} className={inputCls} />
            </Field>
          )}
          <Field label="Wilayah terdampak" name="wilayah_terdampak" error={err("wilayah_terdampak")} className="sm:col-span-2 lg:col-span-3" hint="Mis. 3 RW di Kelurahan X, ruas jalan Y">
            <textarea id="wilayah_terdampak" name="wilayah_terdampak" rows={2} defaultValue={initial?.wilayah_terdampak ?? ""} className={inputCls} />
          </Field>
        </div>
      </Section>

      {/* ---------- Tingkat risiko ---------- */}
      <Section title="Tingkat risiko" description="Penilaian risiko kejadian (berbeda dari tingkat peringatan).">
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="Tingkat risiko" name="risiko" required error={err("risiko")}>
            <Select id="risiko" name="risiko" value={risiko} onChange={(e) => setRisiko(e.target.value)} className={inputCls} aria-invalid={inv("risiko")}>
              <option value="">Pilih tingkat risiko</option>
              {refs.risiko.map((r) => <option key={r.kode} value={r.kode}>{r.nama} — {r.keterangan}</option>)}
            </Select>
          </Field>
          <div className="rounded-xl glass-soft p-4 text-sm">
            <p className="flex items-center gap-2 font-medium"><FiZap className="h-4 w-4 text-accent-hover" /> Saran sistem (aturan simulasi)</p>
            {saran ? (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <RisikoBadge kode={saran.kode} nama={saran.kode[0].toUpperCase() + saran.kode.slice(1)} />
                <span className="text-xs text-muted">berdasarkan {saran.alasan}</span>
                {risiko !== saran.kode && (
                  <button type="button" onClick={() => setRisiko(saran.kode)} className={btn.small}>Gunakan saran</button>
                )}
              </div>
            ) : (
              <p className="mt-2 text-xs text-muted">
                Isi {kategori === "banjir" ? "ketinggian air" : "kondisi longsoran"} untuk melihat saran.
              </p>
            )}
            <details className="mt-3 text-xs text-muted">
              <summary className="cursor-pointer hover:text-ink">Dasar penilaian</summary>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {DASAR_PENILAIAN_KEJADIAN.map((d) => <li key={d}>{d}</li>)}
              </ul>
              <p className="mt-2">Bukan penilaian resmi BNPB/BPBD. Keputusan akhir tetap pada petugas.</p>
            </details>
          </div>
        </div>
      </Section>

      {!initial && (
        <Section title="Foto kondisi awal" description="Opsional. Foto berikutnya bisa ditambah saat mencatat perkembangan atau di halaman ubah data.">
          <div className="space-y-4">
            <FotoInput error={err("foto")} label="Foto" />
            <Field label="Keterangan foto (opsional)" name="keterangan_foto" hint="Mis. “Genangan ±60 cm di permukiman RW 02”.">
              <input id="keterangan_foto" name="keterangan_foto" maxLength={300} className={inputCls} />
            </Field>
          </div>
        </Section>
      )}

      {initial && (
        <Section title="Catatan perubahan" description="Opsional. Dicatat di riwayat perkembangan.">
          <textarea name="catatan" rows={2} className={inputCls} placeholder="Mis. koreksi koordinat berdasarkan survei lapangan" />
        </Section>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Link href={cancelHref} className={btn.secondary}>Batal</Link>
        <SubmitButton pending={pending}>{initial ? "Simpan perubahan" : "Simpan kejadian"}</SubmitButton>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <FiInfo className="h-3.5 w-3.5" /> Setiap penyimpanan tercatat di riwayat dan mengirim notifikasi ke pengguna yang memantau wilayah ini.
      </p>
    </form>
  );
}

function Section({ title, description, children }) {
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="font-display text-lg">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}
