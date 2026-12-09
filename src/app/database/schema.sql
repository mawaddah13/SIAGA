-- SIAGA — Sistem Informasi Ancaman dan Geografis Bencana Sulawesi Selatan
-- File   : database/schema.sql
-- Isi    : struktur tabel (SQL standar PostgreSQL)
-- 1. wilayah
CREATE TABLE IF NOT EXISTS kabupaten (
  id          SERIAL PRIMARY KEY,
  kode        VARCHAR(5)   NOT NULL UNIQUE,          -- kode Kemendagri, mis. 73.06
  nama        VARCHAR(100) NOT NULL UNIQUE,          -- mis. Kabupaten Gowa
  jenis       VARCHAR(10)  NOT NULL CHECK (jenis IN ('Kabupaten', 'Kota')),
  ibu_kota    VARCHAR(100),
  latitude    NUMERIC(9,6) NOT NULL,                 -- titik tengah (perkiraan) untuk peta
  longitude   NUMERIC(9,6) NOT NULL
);

CREATE TABLE IF NOT EXISTS kecamatan (
  id            SERIAL PRIMARY KEY,
  kabupaten_id  INTEGER NOT NULL REFERENCES kabupaten(id) ON DELETE RESTRICT,
  nama          VARCHAR(100) NOT NULL,
  UNIQUE (kabupaten_id, nama),
  -- dipakai oleh foreign key gabungan di tabel kejadian
  UNIQUE (id, kabupaten_id)
);

-- 2. data referensi
CREATE TABLE IF NOT EXISTS kategori_bencana (
  id         SERIAL PRIMARY KEY,
  kode       VARCHAR(20)  NOT NULL UNIQUE CHECK (kode IN ('banjir', 'longsor')),
  nama       VARCHAR(50)  NOT NULL,
  deskripsi  TEXT,
  warna      VARCHAR(7)   NOT NULL
);

-- Tingkat risiko = hasil penilaian risiko (Rendah, Sedang, Tinggi, Ekstrem)
CREATE TABLE IF NOT EXISTS tingkat_risiko (
  id          SERIAL PRIMARY KEY,
  kode        VARCHAR(20) NOT NULL UNIQUE,
  nama        VARCHAR(30) NOT NULL,
  urutan      SMALLINT    NOT NULL UNIQUE,
  warna       VARCHAR(7)  NOT NULL,
  keterangan  TEXT
);

-- Tingkat peringatan = tingkat kewaspadaan (Waspada, Siaga, Awas)
CREATE TABLE IF NOT EXISTS tingkat_peringatan (
  id          SERIAL PRIMARY KEY,
  kode        VARCHAR(20) NOT NULL UNIQUE,
  nama        VARCHAR(30) NOT NULL,
  urutan      SMALLINT    NOT NULL UNIQUE,
  warna       VARCHAR(7)  NOT NULL,
  keterangan  TEXT
);

-- 3. pengguna & sesi
CREATE TABLE IF NOT EXISTS users (
  id             SERIAL PRIMARY KEY,
  nama           VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL UNIQUE,
  password_hash  VARCHAR(100) NOT NULL,              -- hash bcrypt, bukan password asli
  role           VARCHAR(20)  NOT NULL CHECK (role IN ('admin', 'petugas', 'masyarakat')),
  kabupaten_id   INTEGER REFERENCES kabupaten(id) ON DELETE SET NULL,  -- wilayah tugas petugas
  no_hp          VARCHAR(20),
  is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
  last_login_at  TIMESTAMPTZ,
  -- Perlindungan dari tebak-tebakan password: setelah 5x gagal, akun dikunci 15 menit
  gagal_login      SMALLINT   NOT NULL DEFAULT 0,
  terkunci_sampai  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CHECK (role <> 'petugas' OR kabupaten_id IS NOT NULL),
  CHECK (email = LOWER(email))                       -- email selalu disimpan huruf kecil
);

CREATE TABLE IF NOT EXISTS sessions (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  CHAR(64)    NOT NULL UNIQUE,           -- SHA-256 dari token di cookie
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- 4. kejadian bencana
CREATE TABLE IF NOT EXISTS kejadian (
  id                 SERIAL PRIMARY KEY,
  kategori_id        INTEGER      NOT NULL REFERENCES kategori_bencana(id) ON DELETE RESTRICT,
  judul              VARCHAR(200) NOT NULL,
  kabupaten_id       INTEGER      NOT NULL REFERENCES kabupaten(id) ON DELETE RESTRICT,
  kecamatan_id       INTEGER      NOT NULL,
  desa_kelurahan     VARCHAR(100),
  alamat             TEXT,
  latitude           NUMERIC(9,6) NOT NULL CHECK (latitude  BETWEEN -8.0 AND -1.5),
  longitude          NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN 117.0 AND 122.5),
  waktu_kejadian     TIMESTAMPTZ  NOT NULL,
  deskripsi          TEXT         NOT NULL,
  tingkat_risiko_id  INTEGER      NOT NULL REFERENCES tingkat_risiko(id) ON DELETE RESTRICT,
  status             VARCHAR(20)  NOT NULL DEFAULT 'aktif'
                     CHECK (status IN ('aktif', 'penanganan', 'selesai')),
  wilayah_terdampak  TEXT,
  is_simulasi        BOOLEAN      NOT NULL DEFAULT FALSE,
  created_by         INTEGER      NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  updated_by         INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  -- "hapus" = arsip, agar riwayat kejadian tidak hilang
  diarsipkan_at      TIMESTAMPTZ,
  diarsipkan_by      INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  -- kecamatan wajib berada di kabupaten yang sama
  FOREIGN KEY (kecamatan_id, kabupaten_id) REFERENCES kecamatan(id, kabupaten_id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_kejadian_waktu     ON kejadian(waktu_kejadian DESC);
CREATE INDEX IF NOT EXISTS idx_kejadian_kabupaten ON kejadian(kabupaten_id);
CREATE INDEX IF NOT EXISTS idx_kejadian_status    ON kejadian(status);

-- Data tambahan khusus banjir (relasi 1:1 dengan kejadian)
CREATE TABLE IF NOT EXISTS detail_banjir (
  kejadian_id               INTEGER PRIMARY KEY REFERENCES kejadian(id) ON DELETE CASCADE,
  ketinggian_air_cm         INTEGER      CHECK (ketinggian_air_cm >= 0),
  kondisi_genangan          VARCHAR(20)  CHECK (kondisi_genangan IN ('meningkat', 'tetap', 'surut')),
  luas_terdampak_ha         NUMERIC(10,2) CHECK (luas_terdampak_ha >= 0),
  jumlah_wilayah_terdampak  INTEGER      CHECK (jumlah_wilayah_terdampak >= 0),
  akses_jalan               VARCHAR(20)  CHECK (akses_jalan IN ('normal', 'terbatas', 'terputus')),
  dampak_masyarakat         TEXT
);

-- Data tambahan khusus tanah longsor (relasi 1:1 dengan kejadian)
CREATE TABLE IF NOT EXISTS detail_longsor (
  kejadian_id         INTEGER PRIMARY KEY REFERENCES kejadian(id) ON DELETE CASCADE,
  kondisi_longsoran   VARCHAR(20)  CHECK (kondisi_longsoran IN ('stabil', 'berpotensi_susulan', 'bergerak')),
  luas_terdampak_ha   NUMERIC(10,2) CHECK (luas_terdampak_ha >= 0),
  akses_jalan         VARCHAR(20)  CHECK (akses_jalan IN ('normal', 'terbatas', 'terputus')),
  material            VARCHAR(100),
  dampak_sekitar      TEXT
);

-- Riwayat perkembangan kejadian (tidak pernah dihapus)
CREATE TABLE IF NOT EXISTS kejadian_riwayat (
  id              SERIAL PRIMARY KEY,
  kejadian_id     INTEGER     NOT NULL REFERENCES kejadian(id) ON DELETE RESTRICT,
  jenis           VARCHAR(20) NOT NULL
                  CHECK (jenis IN ('dibuat', 'status', 'risiko', 'kondisi', 'wilayah', 'data', 'foto',
                                   'penanganan', 'dampak', 'arsip', 'pulih')),
  status_lama     VARCHAR(20),
  status_baru     VARCHAR(20),
  risiko_lama_id  INTEGER REFERENCES tingkat_risiko(id),
  risiko_baru_id  INTEGER REFERENCES tingkat_risiko(id),
  keterangan      TEXT        NOT NULL,
  user_id         INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_riwayat_kejadian ON kejadian_riwayat(kejadian_id, created_at);

-- Data dampak (relasi 1:1), mengikuti komponen data dampak bencana BNPB:
-- korban, pengungsi, kerusakan rumah, dan fasilitas umum.
CREATE TABLE IF NOT EXISTS dampak_kejadian (
  kejadian_id         INTEGER PRIMARY KEY REFERENCES kejadian(id) ON DELETE CASCADE,
  meninggal           INTEGER NOT NULL DEFAULT 0 CHECK (meninggal >= 0),
  hilang              INTEGER NOT NULL DEFAULT 0 CHECK (hilang >= 0),
  luka                INTEGER NOT NULL DEFAULT 0 CHECK (luka >= 0),
  mengungsi_jiwa      INTEGER NOT NULL DEFAULT 0 CHECK (mengungsi_jiwa >= 0),
  terdampak_kk        INTEGER NOT NULL DEFAULT 0 CHECK (terdampak_kk >= 0),
  terdampak_jiwa      INTEGER NOT NULL DEFAULT 0 CHECK (terdampak_jiwa >= 0),
  rumah_terendam      INTEGER NOT NULL DEFAULT 0 CHECK (rumah_terendam >= 0),
  rumah_rusak_ringan  INTEGER NOT NULL DEFAULT 0 CHECK (rumah_rusak_ringan >= 0),
  rumah_rusak_sedang  INTEGER NOT NULL DEFAULT 0 CHECK (rumah_rusak_sedang >= 0),
  rumah_rusak_berat   INTEGER NOT NULL DEFAULT 0 CHECK (rumah_rusak_berat >= 0),
  fasilitas_umum      TEXT,                          -- mis. "1 SD dan 1 masjid terendam"
  posko_pengungsian   VARCHAR(200),
  kebutuhan_mendesak  TEXT,
  updated_by          INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Upaya penanganan yang dilakukan di lapangan (bisa banyak per kejadian)
CREATE TABLE IF NOT EXISTS penanganan (
  id           SERIAL PRIMARY KEY,
  kejadian_id  INTEGER      NOT NULL REFERENCES kejadian(id) ON DELETE CASCADE,
  waktu        TIMESTAMPTZ  NOT NULL,
  jenis        VARCHAR(30)  NOT NULL
               CHECK (jenis IN ('kaji_cepat', 'evakuasi', 'pengungsian', 'logistik', 'kesehatan',
                                'pembersihan', 'perbaikan_darurat', 'pengalihan_jalan', 'koordinasi', 'lainnya')),
  uraian       TEXT         NOT NULL,
  pelaksana    VARCHAR(200) NOT NULL,               -- instansi/tim yang terlibat
  user_id      INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_penanganan_kejadian ON penanganan(kejadian_id, waktu);

-- Foto dokumentasi (bisa banyak per kejadian), dikelompokkan per tahap laporan:
--   kaji_cepat = laporan awal saat tim tiba, penanganan = laporan perkembangan,
--   pemulihan  = kondisi setelah penanganan / laporan akhir.
-- Yang boleh mengunggah: admin (semua wilayah) dan petugas (wilayah tugasnya).
CREATE TABLE IF NOT EXISTS dokumentasi (
  id             SERIAL PRIMARY KEY,
  kejadian_id    INTEGER      NOT NULL REFERENCES kejadian(id) ON DELETE CASCADE,
  riwayat_id     INTEGER      REFERENCES kejadian_riwayat(id) ON DELETE SET NULL,  -- foto milik catatan perkembangan ini
  penanganan_id  INTEGER      REFERENCES penanganan(id) ON DELETE SET NULL,        -- atau milik catatan penanganan ini
  tahap          VARCHAR(20)  NOT NULL CHECK (tahap IN ('kaji_cepat', 'penanganan', 'pemulihan')),
  file_path      VARCHAR(255) NOT NULL,              -- path file di public/uploads, bukan isi file
  keterangan     VARCHAR(300),
  waktu_foto     TIMESTAMPTZ  NOT NULL,
  is_simulasi    BOOLEAN      NOT NULL DEFAULT FALSE,
  diunggah_oleh  INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_dokumentasi_kejadian ON dokumentasi(kejadian_id, waktu_foto);

-- 5. risiko per wilayah
CREATE TABLE IF NOT EXISTS risiko_wilayah (
  id                 SERIAL PRIMARY KEY,
  kabupaten_id       INTEGER     NOT NULL REFERENCES kabupaten(id) ON DELETE RESTRICT,
  kategori_id        INTEGER     NOT NULL REFERENCES kategori_bencana(id) ON DELETE RESTRICT,
  tingkat_risiko_id  INTEGER     NOT NULL REFERENCES tingkat_risiko(id) ON DELETE RESTRICT,
  deskripsi          TEXT        NOT NULL,
  faktor             TEXT        NOT NULL,           -- alasan penentuan tingkat risiko
  updated_by         INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (kabupaten_id, kategori_id)
);

CREATE TABLE IF NOT EXISTS risiko_wilayah_riwayat (
  id                 SERIAL PRIMARY KEY,
  risiko_wilayah_id  INTEGER     NOT NULL REFERENCES risiko_wilayah(id) ON DELETE CASCADE,
  tingkat_lama_id    INTEGER     REFERENCES tingkat_risiko(id),
  tingkat_baru_id    INTEGER     NOT NULL REFERENCES tingkat_risiko(id),
  faktor             TEXT        NOT NULL,
  user_id            INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. peringatan dini
CREATE TABLE IF NOT EXISTS peringatan (
  id                      SERIAL PRIMARY KEY,
  judul                   VARCHAR(200) NOT NULL,
  kategori_id             INTEGER      NOT NULL REFERENCES kategori_bencana(id) ON DELETE RESTRICT,
  tingkat_peringatan_id   INTEGER      NOT NULL REFERENCES tingkat_peringatan(id) ON DELETE RESTRICT,
  deskripsi               TEXT         NOT NULL,
  arahan                  TEXT         NOT NULL,     -- tindakan yang disarankan
  waktu_terbit            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  berlaku_sampai          TIMESTAMPTZ,               -- kosong = sampai diakhiri manual
  status                  VARCHAR(20)  NOT NULL DEFAULT 'aktif'
                          CHECK (status IN ('aktif', 'berakhir', 'dibatalkan')),
  is_simulasi             BOOLEAN      NOT NULL DEFAULT FALSE,
  created_by              INTEGER      NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  updated_by              INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CHECK (berlaku_sampai IS NULL OR berlaku_sampai > waktu_terbit)
);

-- Satu peringatan bisa mencakup beberapa kabupaten/kota (many-to-many)
CREATE TABLE IF NOT EXISTS peringatan_wilayah (
  peringatan_id  INTEGER NOT NULL REFERENCES peringatan(id) ON DELETE CASCADE,
  kabupaten_id   INTEGER NOT NULL REFERENCES kabupaten(id) ON DELETE RESTRICT,
  PRIMARY KEY (peringatan_id, kabupaten_id)
);

-- 7. notifikasi, wilayah pantauan, preferensi
CREATE TABLE IF NOT EXISTS notifikasi (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tipe           VARCHAR(30)  NOT NULL
                 CHECK (tipe IN ('kejadian_baru', 'kejadian_update', 'risiko', 'peringatan_baru',
                                 'peringatan_update', 'peringatan_berakhir', 'sistem')),
  judul          VARCHAR(200) NOT NULL,
  pesan          TEXT         NOT NULL,
  link           VARCHAR(255),
  kejadian_id    INTEGER      REFERENCES kejadian(id) ON DELETE CASCADE,
  peringatan_id  INTEGER      REFERENCES peringatan(id) ON DELETE CASCADE,
  is_read        BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifikasi_user ON notifikasi(user_id, is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS wilayah_pantauan (
  user_id       INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kabupaten_id  INTEGER     NOT NULL REFERENCES kabupaten(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, kabupaten_id)
);

CREATE TABLE IF NOT EXISTS preferensi_notifikasi (
  user_id             INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  notif_kejadian      BOOLEAN NOT NULL DEFAULT TRUE,   -- kejadian baru
  notif_perkembangan  BOOLEAN NOT NULL DEFAULT TRUE,   -- perubahan status/risiko kejadian
  notif_peringatan    BOOLEAN NOT NULL DEFAULT TRUE,   -- peringatan dini
  notif_banjir        BOOLEAN NOT NULL DEFAULT TRUE,
  notif_longsor       BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. log aktivitas & informasi publik
CREATE TABLE IF NOT EXISTS log_aktivitas (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  aksi        VARCHAR(30) NOT NULL,                  -- tambah, ubah, arsip, login, dll.
  entitas     VARCHAR(30) NOT NULL,                  -- kejadian, peringatan, pengguna, dll.
  entitas_id  INTEGER,
  keterangan  TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_log_waktu ON log_aktivitas(created_at DESC);

CREATE TABLE IF NOT EXISTS informasi_publik (
  id            SERIAL PRIMARY KEY,
  judul         VARCHAR(200) NOT NULL,
  isi           TEXT         NOT NULL,
  tipe          VARCHAR(20)  NOT NULL CHECK (tipe IN ('pengumuman', 'edukasi')),
  is_published  BOOLEAN      NOT NULL DEFAULT TRUE,
  created_by    INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- penyesuaian untuk database versi lama (aman dijalankan berulang)
ALTER TABLE users ADD COLUMN IF NOT EXISTS gagal_login SMALLINT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS terkunci_sampai TIMESTAMPTZ;

ALTER TABLE kejadian_riwayat DROP CONSTRAINT IF EXISTS kejadian_riwayat_jenis_check;
ALTER TABLE kejadian_riwayat ADD CONSTRAINT kejadian_riwayat_jenis_check
  CHECK (jenis IN ('dibuat', 'status', 'risiko', 'kondisi', 'wilayah', 'data', 'foto',
                   'penanganan', 'dampak', 'arsip', 'pulih'));

ALTER TABLE dokumentasi ADD COLUMN IF NOT EXISTS riwayat_id INTEGER REFERENCES kejadian_riwayat(id) ON DELETE SET NULL;
ALTER TABLE dokumentasi ALTER COLUMN keterangan DROP NOT NULL;
