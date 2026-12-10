<div align="center">
  <img src="public/logo.png" alt="Logo SIAGA" width="160" />

  <h1>SIAGA</h1>

  <strong>Sistem Informasi Ancaman dan Geografis Bencana Sulawesi Selatan</strong>

  <em>Monitoring, pemetaan tingkat risiko, dan peringatan dini banjir dan tanah longsor berbasis web.</em>

  <p>
    <img src="https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js App Router" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=for-the-badge&logo=openstreetmap&logoColor=white" alt="OpenStreetMap" />
  </p>
</div>

---

## 🧭 Navigasi

- [Tentang SIAGA](#-tentang-siaga)
- [Fitur Utama Sistem](#-fitur-utama-sistem)
- [Alur Kejadian & Peringatan](#-alur-kejadian--peringatan)
- [Tingkat Pengguna](#-tingkat-pengguna)
- [Teknologi](#️-teknologi-yang-digunakan)
- [Struktur Basis Data](#️-struktur-basis-data)
- [Struktur Direktori](#️-struktur-direktori)
- [Instalasi](#️-panduan-instalasi-dan-menjalankan-project)
- [Akun Demo](#-akun-demo-untuk-pengujian)

## 🌧️ Tentang SIAGA

**SIAGA** adalah sistem informasi untuk memantau kejadian **banjir** dan **tanah longsor** di **Provinsi Sulawesi Selatan** (21 kabupaten dan 3 kota beserta kecamatannya). Masyarakat bisa melihat peta kejadian, tingkat risiko tiap wilayah, dan peringatan dini, sedangkan petugas BPBD wilayah dan admin mencatat kejadian, perkembangan, penanganan, data dampak, dan foto dokumentasi dari dashboard.

Banjir dan longsor adalah bencana yang paling sering terjadi di Sulawesi Selatan, terutama saat musim hujan. Informasinya sering tersebar di banyak tempat. SIAGA mengumpulkannya dalam satu aplikasi yang bisa dibuka siapa saja.

SIAGA dibangun dengan tiga prinsip:

- **Data per wilayah**: setiap petugas hanya bisa mengubah data di wilayah tugasnya. Tombol yang tidak boleh dipakai tetap tampil, tapi terkunci, dan alasannya muncul saat kursor diarahkan.
- **Riwayat yang tidak hilang**: setiap perubahan status, risiko, kondisi, dampak, dan penanganan tercatat di riwayat. Kejadian tidak pernah dihapus, hanya diarsipkan.
- **Data yang konsisten**: aturan dijaga langsung oleh PostgreSQL lewat `CHECK`, `UNIQUE`, dan `FOREIGN KEY`, dan perubahan yang terdiri dari beberapa langkah berjalan dalam satu transaksi.

> Data kejadian dan peringatan bertanda **[Simulasi]** dibuat untuk demonstrasi, bukan laporan kejadian nyata. Tingkat risiko dihitung dengan aturan sederhana dan **bukan penilaian resmi** BNPB/BPBD/BMKG.

## ✨ Fitur Utama Sistem

### 1. 🏠 Halaman Publik

- **Beranda:** ringkasan kejadian yang sedang berjalan, peringatan aktif, kejadian terbaru, dan informasi siaga bencana.
- **Peta Bencana:** seluruh titik kejadian di atas peta OpenStreetMap, dengan filter jenis bencana, status, tingkat risiko, dan wilayah.
- **Kejadian:** daftar dan detail kejadian, lengkap dengan kondisi, data dampak, penanganan di lapangan, riwayat perkembangan, dan foto.
- **Peringatan Dini:** peringatan Waspada, Siaga, dan Awas beserta wilayah dan masa berlakunya.
- **Tingkat Risiko:** risiko banjir dan longsor tiap kabupaten/kota beserta alasan penilaiannya.
- **Statistik:** grafik kejadian per bulan, per wilayah, per kecamatan, per status, dan per tingkat risiko.

### 2. 🔐 Autentikasi dan Hak Akses

- Satu halaman login untuk **Admin, Petugas, dan Masyarakat**, dan halaman daftar khusus masyarakat.
- Pengunjung bisa menjelajah seluruh halaman publik tanpa login.
- Password disimpan sebagai hash **bcrypt**. Sesi disimpan di database (token di-hash **SHA-256**) dengan cookie HttpOnly.
- Setelah **5 kali** salah password, akun dikunci **15 menit**.
- Hak akses diperiksa ulang **di server** pada setiap halaman dan setiap Server Action.

### 3. 📍 Kejadian dan Perkembangan

- Petugas mencatat kejadian beserta lokasi (kabupaten, kecamatan, desa, koordinat di peta), waktu, deskripsi, status, dan tingkat risiko.
- Data khusus **banjir** (ketinggian air, kondisi genangan, luas, akses jalan) dan **longsor** (kondisi longsoran, material, luas, akses jalan).
- **Catat perkembangan:** ubah status, tingkat risiko, dan kondisi terbaru, boleh disertai foto.
- **Penanganan di lapangan:** kaji cepat, evakuasi, pengungsian & posko, logistik, kesehatan, pembersihan, perbaikan darurat, pengalihan jalan, dan koordinasi, lengkap dengan waktu dan pelaksananya.
- **Data dampak** mengikuti komponen data dampak BNPB: korban, pengungsi, warga terdampak, kerusakan rumah, fasilitas umum, posko, dan kebutuhan mendesak. Isian diperiksa logikanya (misalnya pengungsi tidak boleh melebihi warga terdampak).
- Admin bisa **mengarsipkan** dan **memulihkan** kejadian. Data tidak pernah dihapus.

### 4. 📷 Foto Dokumentasi

- Foto **opsional** dan menempel pada catatannya masing-masing: kondisi awal, catatan perkembangan, atau catatan penanganan.
- Foto tampil di bawah catatannya, bisa disembunyikan, dan diklik untuk dilihat besar.
- Petugas wilayah dan admin bisa menambah, mengubah keterangan, dan menghapus foto di halaman **Ubah data & foto**.
- Format JPG, PNG, atau WEBP, maksimal **5 foto × 5 MB** sekali unggah. Isi file diperiksa, bukan hanya ekstensinya.

### 5. ⚠️ Tingkat Risiko dan Peringatan Dini

- Sistem memberi **saran tingkat risiko** per wilayah dari jumlah kejadian 12 bulan terakhir dan kejadian yang belum selesai.
- Petugas menetapkan tingkat risiko dengan **alasan tertulis**. Setiap perubahan masuk ke riwayat risiko.
- Peringatan dini bisa mencakup beberapa kabupaten/kota sekaligus, dan otomatis **berakhir** saat masa berlakunya lewat.

### 6. 🔔 Notifikasi

- Masyarakat memilih **wilayah pantauan** dan jenis notifikasi yang ingin diterima.
- Notifikasi dikirim saat ada kejadian baru, perkembangan, perubahan risiko, atau peringatan di wilayah yang dipantau.

### 7. 🛡️ Panel Admin dan Laporan

- **Pengguna:** tambah, ubah, aktifkan, dan nonaktifkan akun admin, petugas, dan masyarakat.
- **Data wilayah, kategori, dan tingkat:** ubah data kabupaten dan kecamatan serta keterangan data referensi.
- **Informasi publik:** pengumuman dan materi edukasi di beranda.
- **Riwayat perubahan:** log semua aktivitas admin dan petugas.
- **Laporan & Statistik:** rekap per periode, perbandingan dengan periode sebelumnya, ekspor **CSV**, dan versi cetak.

### 8. 👥 Dashboard Berdasarkan Peran

| Peran | Fokus |
|---|---|
| **Admin** | Seluruh wilayah: kejadian, risiko, peringatan, pengguna, data master, log aktivitas, dan laporan. |
| **Petugas** | Wilayah tugasnya: kejadian, perkembangan, penanganan, dampak, foto, risiko, peringatan, dan laporan. |
| **Masyarakat** | Wilayah pantauan, pengaturan notifikasi, dan notifikasi. |
| **Pengunjung** | Beranda, peta, kejadian, peringatan, tingkat risiko, dan statistik tanpa login. |

## 🔁 Alur Kejadian & Peringatan

### Alur Kejadian

```text
Petugas/admin catat kejadian baru (boleh dengan foto kondisi awal)
                    │
                    ▼
                  Aktif ──── catat perkembangan, penanganan, data dampak, foto
                    │
           Tim mulai bekerja di lokasi
                    ▼
            Dalam penanganan ──── catat perkembangan, penanganan, data dampak, foto
                    │
         Air surut / lereng dinyatakan stabil
                    ▼
                 Selesai

Setiap perubahan tercatat di riwayat dan dikirim sebagai notifikasi
ke warga yang memantau wilayah tersebut.
Admin bisa mengarsipkan kejadian, dan memulihkannya kembali.
```

### Alur Peringatan Dini

```text
Petugas/admin terbitkan peringatan (Waspada / Siaga / Awas)
        untuk satu atau beberapa kabupaten/kota
                    │
                    ▼
                  Aktif ──► notifikasi ke warga di wilayah itu
                    │
        ┌───────────┴─────────────┐
        ▼                         ▼
  Diakhiri petugas, atau     Dibatalkan petugas
  masa berlaku lewat         (peringatan tidak jadi berlaku)
  (otomatis)
        ▼
     Berakhir
```

**Prinsip penting:** penyimpanan kejadian beserta detail, riwayat, notifikasi, dan fotonya berjalan di dalam **satu transaksi PostgreSQL** (`BEGIN / COMMIT / ROLLBACK`). Bila satu langkah gagal, seluruh perubahan dibatalkan, dan file foto yang sudah terunggah ikut dihapus.

## 👥 Tingkat Pengguna

| Fitur | Pengunjung | Masyarakat | Petugas | Admin |
|---|:-:|:-:|:-:|:-:|
| Beranda, peta, kejadian, peringatan, risiko, statistik | ✓ | ✓ | ✓ | ✓ |
| Daftar akun sendiri | ✓ | – | – | – |
| Wilayah pantauan & pengaturan notifikasi | – | ✓ | – | – |
| Tambah/ubah kejadian & catat perkembangan | – | – | ✓ wilayah tugas | ✓ semua |
| Penanganan, data dampak, dan foto | – | – | ✓ wilayah tugas | ✓ semua |
| Tingkat risiko wilayah & peringatan dini | – | – | ✓ wilayah tugas | ✓ semua |
| Laporan & ekspor CSV | – | – | ✓ | ✓ |
| Arsipkan/pulihkan kejadian | – | – | – | ✓ |
| Pengguna, data master, informasi publik, log aktivitas | – | – | – | ✓ |

**Aturan hak akses:**

- **Petugas** hanya bisa mengubah data di kabupaten/kota tugasnya. Data wilayah lain tetap bisa dilihat, tapi tombolnya terkunci beserta alasannya.
- **Admin** tidak bisa menonaktifkan akunnya sendiri atau menurunkan perannya sendiri.
- Akun **nonaktif** tidak bisa login, dan sesi aktifnya langsung dihapus.
- Kejadian yang **diarsipkan** tidak bisa diubah sampai dipulihkan admin.

## 🛠️ Teknologi yang Digunakan

| Bagian | Teknologi | Peran |
|---|---|---|
| Framework | **Next.js 16 (App Router)** | Routing, Server Components, Server Actions, dan Route Handlers. |
| Bahasa | **JavaScript (JSX)** | Logika aplikasi dan komponen antarmuka. |
| UI | **React 19** | Komponen interaktif, pop up, galeri foto, dan notifikasi. |
| Styling | **Tailwind CSS 4** | Tampilan responsif dengan tema kaca (*glassmorphism*). |
| Peta | **OpenStreetMap** | Tile peta disusun sendiri, tanpa Leaflet. |
| Grafik | **SVG buatan sendiri** | Grafik statistik tanpa library chart. |
| Ikon | **react-icons** | Ikon navbar, sidebar, tombol, dan kartu. |
| Database | **PostgreSQL** | Wilayah, pengguna, kejadian, risiko, peringatan, notifikasi, dan foto. |
| Database Driver | **node-postgres (`pg`)** | Koneksi PostgreSQL dan SQL berparameter (tanpa ORM). |
| Password Hashing | **bcryptjs** | Hash dan verifikasi password. |

Library tambahan hanya `pg`, `react-icons`, dan `bcryptjs`.

## 🗂️ Struktur Basis Data

Basis data SIAGA terdiri atas **23 tabel** yang saling berhubungan.

| No. | Tabel | Kegunaan |
|---:|---|---|
| 1 | `kabupaten` | 24 kabupaten/kota di Sulawesi Selatan beserta kode Kemendagri dan titik tengahnya. |
| 2 | `kecamatan` | Kecamatan di setiap kabupaten/kota. |
| 3 | `kategori_bencana` | Jenis bencana: banjir dan tanah longsor. |
| 4 | `tingkat_risiko` | Rendah, Sedang, Tinggi, dan Ekstrem. |
| 5 | `tingkat_peringatan` | Waspada, Siaga, dan Awas. |
| 6 | `users` | Akun admin, petugas, dan masyarakat, termasuk wilayah tugas petugas dan penguncian login. |
| 7 | `sessions` | Sesi login (token disimpan dalam bentuk hash). |
| 8 | `kejadian` | Data utama kejadian: lokasi, waktu, deskripsi, status, risiko, dan arsip. |
| 9 | `detail_banjir` | Data khusus banjir (1:1 dengan kejadian). |
| 10 | `detail_longsor` | Data khusus tanah longsor (1:1 dengan kejadian). |
| 11 | `kejadian_riwayat` | Riwayat perkembangan kejadian. Tidak pernah dihapus. |
| 12 | `dampak_kejadian` | Korban, pengungsi, kerusakan rumah, fasilitas umum, posko, dan kebutuhan mendesak. |
| 13 | `penanganan` | Upaya penanganan di lapangan beserta waktu dan pelaksananya. |
| 14 | `dokumentasi` | Foto milik satu catatan perkembangan atau penanganan. Database hanya menyimpan lokasi file. |
| 15 | `risiko_wilayah` | Tingkat risiko banjir dan longsor per kabupaten/kota beserta alasannya. |
| 16 | `risiko_wilayah_riwayat` | Riwayat perubahan tingkat risiko wilayah. |
| 17 | `peringatan` | Peringatan dini beserta arahan dan masa berlakunya. |
| 18 | `peringatan_wilayah` | Wilayah yang dicakup tiap peringatan (banyak ke banyak). |
| 19 | `notifikasi` | Notifikasi internal untuk setiap pengguna. |
| 20 | `wilayah_pantauan` | Kabupaten/kota yang dipantau masyarakat. |
| 21 | `preferensi_notifikasi` | Jenis notifikasi yang ingin diterima masyarakat. |
| 22 | `log_aktivitas` | Riwayat perubahan data oleh admin dan petugas. |
| 23 | `informasi_publik` | Pengumuman dan materi edukasi di beranda. |

> Urutan di atas sama dengan urutan `CREATE TABLE` pada `database/schema.sql`, sehingga tabel induk selalu dibuat sebelum tabel yang merujuknya.

Entitas `kejadian` menjadi pusat: detail banjir/longsor, data dampak, penanganan, riwayat, dan foto semuanya merujuk ke sana. Kecamatan dikunci agar selalu berada di kabupaten yang sama dengan kejadiannya lewat foreign key gabungan `(kecamatan_id, kabupaten_id)`.

Seluruh aturan integritas ditulis **deklaratif**: `PRIMARY KEY`, `FOREIGN KEY` beserta aturan `ON DELETE`, `UNIQUE`, `NOT NULL`, `DEFAULT`, dan `CHECK`. Tidak ada trigger, stored procedure, maupun PL/pgSQL. Aturan yang butuh beberapa langkah dijalankan aplikasi di dalam transaksi.

## 🗃️ Struktur Direktori

```text
siaga/
├── database/
│   ├── schema.sql               # Tabel, relasi, constraint, dan index (aman dijalankan ulang)
│   └── seed.sql                 # Wilayah, referensi, akun demo, dan data simulasi
├── public/
│   ├── logo.png                 # Logo navbar, sidebar, dan favicon
│   └── uploads/
│       └── dokumentasi/         # Foto dokumentasi yang diunggah petugas/admin
├── src/
│   ├── app/
│   │   ├── page.jsx             # Beranda
│   │   ├── layout.jsx           # Kerangka halaman, font, dan latar
│   │   ├── globals.css          # Tema kaca, animasi, dan tile peta
│   │   ├── (auth)/              # Login dan daftar
│   │   ├── (public)/            # Peta, kejadian, peringatan, risiko, statistik, akun, notifikasi
│   │   ├── dashboard/           # Ringkasan, kejadian, peta, risiko, peringatan, laporan,
│   │   │                        # pengguna, wilayah, referensi, informasi, aktivitas
│   │   └── api/                 # Route Handler (jumlah notifikasi)
│   ├── actions/                 # Server Actions: auth, akun, admin, kejadian, lapangan, risiko, peringatan
│   ├── components/              # Navbar, DashboardShell, peta, galeri, kartu, pop up, form (.jsx)
│   └── lib/
│       ├── db.js                # Koneksi PostgreSQL, query berparameter, transaksi
│       ├── data/                # Seluruh query baca data
│       ├── auth.js · izin.js    # Sesi login dan aturan hak akses
│       ├── validation.js        # Aturan input
│       └── upload.js            # Simpan, periksa, dan hapus file foto
├── .env.example
├── next.config.mjs
├── package.json
└── README.md
```

**Aturan pembagian file:**

- File `.jsx` (halaman dan komponen) hanya menampilkan. Tidak ada query SQL di file `.jsx`.
- Semua query baca data ada di `src/lib/data/`, dan semua perubahan data lewat Server Actions di `src/actions/`.

Foto disimpan sebagai **file** di `public/uploads/dokumentasi/`, sedangkan database hanya menyimpan **lokasinya** (contoh `dokumentasi/4d0346aa-9e89-4f50-92e5-c764c91d8200.jpg`).

## ⚙️ Panduan Instalasi dan Menjalankan Project

### 1. Siapkan Folder Project

Salin atau clone folder project, lalu masuk ke dalamnya:

```bash
cd siaga
```

### 2. Install Dependencies

Pastikan **Node.js 20+**, **npm**, dan **PostgreSQL 14+** sudah terpasang, lalu jalankan:

```bash
npm install
```

### 3. Konfigurasi Environment

Salin `.env.example` menjadi **`.env.local`** di root project (sejajar dengan `package.json`), lalu sesuaikan password PostgreSQL:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/siaga
SESSION_DURATION_HOURS=8
```

Jika password mengandung karakter khusus (`@ # : / ?`), ubah ke bentuk URL-encoded. Contoh: `p@ss#1` menjadi `p%40ss%231`.


### 4. Buat dan Isi Database PostgreSQL

1. Buka **pgAdmin 4**, klik kanan `Databases` → `Create` → `Database...`, lalu buat database bernama **`siaga`**.
2. Klik kanan database **`siaga`** → **Query Tool**.
3. Buka dan jalankan (**F5**) file berikut **secara berurutan**:
   1. **`database/schema.sql`**: membuat tabel, relasi, constraint, dan index.
   2. **`database/seed.sql`**: mengisi data wilayah, referensi, akun demo, dan data simulasi.

Lewat terminal, perintahnya:

```bash
createdb siaga
psql -d siaga -f database/schema.sql
psql -d siaga -f database/seed.sql
```

> `schema.sql` dan `seed.sql` **aman dijalankan ulang**. Tabel tidak di-DROP, data yang sudah ada tidak ditimpa, dan perubahan yang dibuat lewat web tetap utuh. Waktu kejadian pada seed dihitung mundur dari saat file dijalankan, sehingga data demo selalu terlihat baru.

### 5. Jalankan Aplikasi

```bash
npm run dev
```

Buka aplikasi di browser:

```text
http://localhost:3000
```

## 🔑 Akun Demo untuk Pengujian

Semua password akun demo disimpan sebagai hash `bcryptjs`.

| Role | Nama | Email | Password | Kondisi Demo |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Talista Aminarti | `admin@siaga.id` | `admin123` | Akses penuh seluruh wilayah, data master, log aktivitas, dan laporan. |
| **Admin** | Sora Alvian | `admin2@siaga.id` | `admin123` | Admin kedua untuk mencoba kelola pengguna. |
| **Petugas** | Aliyah Husna | `petugasgowa@siaga.id` | `petugas123` | **Kab. Gowa**: banjir Sungguminasa dengan foto di riwayat, dan genangan Pallangga dengan foto penanganan logistik. |
| **Petugas** | Ludwig Elysium | `petugasmakassar@siaga.id` | `petugas123` | **Kota Makassar**: banjir Antang dengan foto penanganan kesehatan. |
| **Petugas** | Rasya Mawar | `petugasmaros@siaga.id` | `petugas123` | **Kab. Maros**: banjir Turikale dengan data dampak terbaru dan foto posko pengungsian. |
| **Petugas** | Daia Grayon | `petugastoraja@siaga.id` | `petugas123` | **Kab. Tana Toraja**: longsor lereng Makale dengan foto perbaikan darurat. |
| **Petugas** | Lee Hyein | `petugasenrekang@siaga.id` | `petugas123` | **Kab. Enrekang**: longsor jalan poros Baraka dengan foto perkembangan. |
| **Petugas** | Joenathan | `petugasluwuutara@siaga.id` | `petugas123` | **Kab. Luwu Utara**: banjir Masamba (risiko Ekstrem) dan longsor Sabbang – Rongkong. |
| **Masyarakat** | Hanni Pham | `warga@gmail.com` | `warga123` | Memantau **Gowa, Maros, dan Takalar**, sudah punya notifikasi kejadian dan peringatan. |
| **Pengunjung** | - | - | - | Jelajah beranda, peta, kejadian, peringatan, risiko, dan statistik tanpa login. |

Setiap kabupaten/kota punya satu akun petugas dengan pola `petugas<wilayah>@siaga.id` dan password `petugas123`, misalnya `petugasbone@siaga.id`, `petugaswajo@siaga.id`, dan `petugaspalopo@siaga.id`. Kota Makassar punya dua petugas (`petugasmakassar@siaga.id` dan `petugasmakassar2@siaga.id`).

> **Mencoba tombol terkunci:** login sebagai `petugasgowa@siaga.id`, buka **Tingkat Risiko** di dashboard, lalu arahkan kursor ke tombol **Perbarui** milik Kota Makassar. Tombolnya terkunci, dan alasannya muncul di tooltip.

> **Mencoba foto:** buka kejadian **[Simulasi] Banjir di Kelurahan Antang, Manggala**. Foto penanganan kesehatan tampil di bawah catatannya di **Riwayat perkembangan** dan di bagian **Penanganan**. Klik foto untuk melihatnya besar.

---

<div align="center">
  <sub>SIAGA · Sistem Informasi Ancaman dan Geografis Bencana Sulawesi Selatan</sub>
  <br />
  <sub>Data bertanda [Simulasi] hanya untuk demonstrasi, bukan informasi resmi BNPB/BPBD/BMKG.</sub>
</div>