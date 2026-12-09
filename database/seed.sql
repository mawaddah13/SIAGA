-- SIAGA — data awal (seed)
-- Isi: wilayah Sulawesi Selatan, data referensi, akun demo, dan data simulasi
-- (kejadian, dampak, penanganan, riwayat, risiko wilayah, peringatan, informasi publik).
-- Data bertanda [Simulasi] hanya untuk demonstrasi, bukan laporan resmi BNPB/BPBD/BMKG.
-- Waktu kejadian dihitung mundur dari NOW() supaya demo selalu terlihat baru.
BEGIN;

-- 1. kabupaten / kota (kode Kemendagri; koordinat = titik tengah perkiraan)
INSERT INTO kabupaten (kode, nama, jenis, ibu_kota, latitude, longitude) VALUES
  ('73.01', 'Kabupaten Kepulauan Selayar',        'Kabupaten', 'Benteng',      -6.120000, 120.460000),
  ('73.02', 'Kabupaten Bulukumba',                'Kabupaten', 'Bulukumba',    -5.420000, 120.150000),
  ('73.03', 'Kabupaten Bantaeng',                 'Kabupaten', 'Bantaeng',     -5.480000, 119.960000),
  ('73.04', 'Kabupaten Jeneponto',                'Kabupaten', 'Bontosunggu',  -5.620000, 119.730000),
  ('73.05', 'Kabupaten Takalar',                  'Kabupaten', 'Pattallassang',-5.420000, 119.480000),
  ('73.06', 'Kabupaten Gowa',                     'Kabupaten', 'Sungguminasa', -5.280000, 119.700000),
  ('73.07', 'Kabupaten Sinjai',                   'Kabupaten', 'Balangnipa',   -5.190000, 120.120000),
  ('73.08', 'Kabupaten Bone',                     'Kabupaten', 'Watampone',    -4.700000, 120.140000),
  ('73.09', 'Kabupaten Maros',                    'Kabupaten', 'Turikale',     -4.980000, 119.700000),
  ('73.10', 'Kabupaten Pangkajene dan Kepulauan', 'Kabupaten', 'Pangkajene',   -4.820000, 119.620000),
  ('73.11', 'Kabupaten Barru',                    'Kabupaten', 'Barru',        -4.420000, 119.700000),
  ('73.12', 'Kabupaten Soppeng',                  'Kabupaten', 'Watansoppeng', -4.350000, 119.900000),
  ('73.13', 'Kabupaten Wajo',                     'Kabupaten', 'Sengkang',     -4.000000, 120.170000),
  ('73.14', 'Kabupaten Sidenreng Rappang',        'Kabupaten', 'Pangkajene Sidenreng', -3.850000, 119.960000),
  ('73.15', 'Kabupaten Pinrang',                  'Kabupaten', 'Pinrang',      -3.650000, 119.680000),
  ('73.16', 'Kabupaten Enrekang',                 'Kabupaten', 'Enrekang',     -3.450000, 119.880000),
  ('73.17', 'Kabupaten Luwu',                     'Kabupaten', 'Belopa',       -3.320000, 120.250000),
  ('73.18', 'Kabupaten Tana Toraja',              'Kabupaten', 'Makale',       -3.120000, 119.800000),
  ('73.22', 'Kabupaten Luwu Utara',               'Kabupaten', 'Masamba',      -2.500000, 120.200000),
  ('73.25', 'Kabupaten Luwu Timur',               'Kabupaten', 'Malili',       -2.550000, 121.000000),
  ('73.26', 'Kabupaten Toraja Utara',             'Kabupaten', 'Rantepao',     -2.920000, 119.880000),
  ('73.71', 'Kota Makassar',                      'Kota',      'Makassar',     -5.140000, 119.430000),
  ('73.72', 'Kota Parepare',                      'Kota',      'Parepare',     -4.010000, 119.640000),
  ('73.73', 'Kota Palopo',                        'Kota',      'Palopo',       -2.990000, 120.190000)
ON CONFLICT (kode) DO NOTHING;

-- 2. kecamatan (dihubungkan ke kabupaten melalui join pada kode)
INSERT INTO kecamatan (kabupaten_id, nama)
SELECT k.id, v.nama
FROM (VALUES
  -- Kepulauan Selayar
  ('73.01','Benteng'),('73.01','Bontoharu'),('73.01','Bontomanai'),('73.01','Bontomatene'),
  ('73.01','Bontosikuyu'),('73.01','Buki'),('73.01','Pasilambena'),('73.01','Pasimarannu'),
  ('73.01','Pasimasunggu'),('73.01','Pasimasunggu Timur'),('73.01','Takabonerate'),
  -- Bulukumba
  ('73.02','Bonto Bahari'),('73.02','Bontotiro'),('73.02','Bulukumpa'),('73.02','Gantarang'),
  ('73.02','Herlang'),('73.02','Kajang'),('73.02','Kindang'),('73.02','Rilau Ale'),
  ('73.02','Ujung Bulu'),('73.02','Ujung Loe'),
  -- Bantaeng
  ('73.03','Bantaeng'),('73.03','Bissappu'),('73.03','Eremerasa'),('73.03','Gantarangkeke'),
  ('73.03','Pajukukang'),('73.03','Sinoa'),('73.03','Tompobulu'),('73.03','Uluere'),
  -- Jeneponto
  ('73.04','Arungkeke'),('73.04','Bangkala'),('73.04','Bangkala Barat'),('73.04','Batang'),
  ('73.04','Binamu'),('73.04','Bontoramba'),('73.04','Kelara'),('73.04','Rumbia'),
  ('73.04','Tamalatea'),('73.04','Tarowang'),('73.04','Turatea'),
  -- Takalar
  ('73.05','Galesong'),('73.05','Galesong Selatan'),('73.05','Galesong Utara'),('73.05','Mangarabombang'),
  ('73.05','Mappakasunggu'),('73.05','Pattallassang'),('73.05','Polombangkeng Selatan'),
  ('73.05','Polombangkeng Utara'),('73.05','Sanrobone'),('73.05','Tanakeke'),
  -- Gowa
  ('73.06','Bajeng'),('73.06','Bajeng Barat'),('73.06','Barombong'),('73.06','Biringbulu'),
  ('73.06','Bontolempangan'),('73.06','Bontomarannu'),('73.06','Bontonompo'),('73.06','Bontonompo Selatan'),
  ('73.06','Bungaya'),('73.06','Manuju'),('73.06','Pallangga'),('73.06','Parangloe'),
  ('73.06','Parigi'),('73.06','Pattallassang'),('73.06','Somba Opu'),('73.06','Tinggimoncong'),
  ('73.06','Tombolo Pao'),('73.06','Tompobulu'),
  -- Sinjai
  ('73.07','Bulupoddo'),('73.07','Pulau Sembilan'),('73.07','Sinjai Barat'),('73.07','Sinjai Borong'),
  ('73.07','Sinjai Selatan'),('73.07','Sinjai Tengah'),('73.07','Sinjai Timur'),('73.07','Sinjai Utara'),
  ('73.07','Tellu Limpoe'),
  -- Bone
  ('73.08','Ajangale'),('73.08','Amali'),('73.08','Awangpone'),('73.08','Barebbo'),('73.08','Bengo'),
  ('73.08','Bontocani'),('73.08','Cenrana'),('73.08','Cina'),('73.08','Dua Boccoe'),('73.08','Kahu'),
  ('73.08','Kajuara'),('73.08','Lamuru'),('73.08','Lappariaja'),('73.08','Libureng'),('73.08','Mare'),
  ('73.08','Palakka'),('73.08','Patimpeng'),('73.08','Ponre'),('73.08','Salomekko'),('73.08','Sibulue'),
  ('73.08','Tanete Riattang'),('73.08','Tanete Riattang Barat'),('73.08','Tanete Riattang Timur'),
  ('73.08','Tellu Limpoe'),('73.08','Tellu Siattinge'),('73.08','Tonra'),('73.08','Ulaweng'),
  -- Maros
  ('73.09','Bantimurung'),('73.09','Bontoa'),('73.09','Camba'),('73.09','Cenrana'),('73.09','Lau'),
  ('73.09','Mallawa'),('73.09','Mandai'),('73.09','Maros Baru'),('73.09','Marusu'),('73.09','Moncongloe'),
  ('73.09','Simbang'),('73.09','Tanralili'),('73.09','Tompobulu'),('73.09','Turikale'),
  -- Pangkajene dan Kepulauan
  ('73.10','Balocci'),('73.10','Bungoro'),('73.10','Labakkang'),('73.10','Liukang Kalmas'),
  ('73.10','Liukang Tangaya'),('73.10','Liukang Tupabbiring'),('73.10','Liukang Tupabbiring Utara'),
  ('73.10','Mandalle'),('73.10','Ma''rang'),('73.10','Minasatene'),('73.10','Pangkajene'),
  ('73.10','Segeri'),('73.10','Tondong Tallasa'),
  -- Barru
  ('73.11','Balusu'),('73.11','Barru'),('73.11','Mallusetasi'),('73.11','Pujananting'),
  ('73.11','Soppeng Riaja'),('73.11','Tanete Riaja'),('73.11','Tanete Rilau'),
  -- Soppeng
  ('73.12','Citta'),('73.12','Donri-Donri'),('73.12','Ganra'),('73.12','Lalabata'),
  ('73.12','Liliriaja'),('73.12','Lilirilau'),('73.12','Marioriawa'),('73.12','Marioriwawo'),
  -- Wajo
  ('73.13','Belawa'),('73.13','Bola'),('73.13','Gilireng'),('73.13','Keera'),('73.13','Majauleng'),
  ('73.13','Maniangpajo'),('73.13','Pammana'),('73.13','Penrang'),('73.13','Pitumpanua'),
  ('73.13','Sabbangparu'),('73.13','Sajoanging'),('73.13','Takkalalla'),('73.13','Tanasitolo'),('73.13','Tempe'),
  -- Sidenreng Rappang
  ('73.14','Baranti'),('73.14','Dua Pitue'),('73.14','Kulo'),('73.14','Maritengngae'),
  ('73.14','Panca Lautang'),('73.14','Panca Rijang'),('73.14','Pitu Riase'),('73.14','Pitu Riawa'),
  ('73.14','Tellu Limpoe'),('73.14','Watang Pulu'),('73.14','Watang Sidenreng'),
  -- Pinrang
  ('73.15','Batulappa'),('73.15','Cempa'),('73.15','Duampanua'),('73.15','Lanrisang'),('73.15','Lembang'),
  ('73.15','Mattiro Bulu'),('73.15','Mattiro Sompe'),('73.15','Paleteang'),('73.15','Patampanua'),
  ('73.15','Suppa'),('73.15','Tiroang'),('73.15','Watang Sawitto'),
  -- Enrekang
  ('73.16','Alla'),('73.16','Anggeraja'),('73.16','Baraka'),('73.16','Baroko'),('73.16','Bungin'),
  ('73.16','Buntu Batu'),('73.16','Cendana'),('73.16','Curio'),('73.16','Enrekang'),('73.16','Maiwa'),
  ('73.16','Malua'),('73.16','Masalle'),
  -- Luwu
  ('73.17','Bajo'),('73.17','Bajo Barat'),('73.17','Bassesangtempe'),('73.17','Bassesangtempe Utara'),
  ('73.17','Belopa'),('73.17','Belopa Utara'),('73.17','Bua'),('73.17','Bua Ponrang'),('73.17','Kamanre'),
  ('73.17','Lamasi'),('73.17','Lamasi Timur'),('73.17','Larompong'),('73.17','Larompong Selatan'),
  ('73.17','Latimojong'),('73.17','Ponrang'),('73.17','Ponrang Selatan'),('73.17','Suli'),
  ('73.17','Suli Barat'),('73.17','Walenrang'),('73.17','Walenrang Barat'),('73.17','Walenrang Timur'),
  ('73.17','Walenrang Utara'),
  -- Tana Toraja
  ('73.18','Bittuang'),('73.18','Bonggakaradeng'),('73.18','Gandang Batu Sillanan'),('73.18','Kurra'),
  ('73.18','Makale'),('73.18','Makale Selatan'),('73.18','Makale Utara'),('73.18','Malimbong Balepe'),
  ('73.18','Mappak'),('73.18','Masanda'),('73.18','Mengkendek'),('73.18','Rano'),('73.18','Rantetayo'),
  ('73.18','Rembon'),('73.18','Saluputti'),('73.18','Sangalla'),('73.18','Sangalla Selatan'),
  ('73.18','Sangalla Utara'),('73.18','Simbuang'),
  -- Luwu Utara
  ('73.22','Baebunta'),('73.22','Baebunta Selatan'),('73.22','Bone-Bone'),('73.22','Malangke'),
  ('73.22','Malangke Barat'),('73.22','Mappedeceng'),('73.22','Masamba'),('73.22','Rampi'),
  ('73.22','Rongkong'),('73.22','Sabbang'),('73.22','Sabbang Selatan'),('73.22','Seko'),
  ('73.22','Sukamaju'),('73.22','Sukamaju Selatan'),('73.22','Tana Lili'),
  -- Luwu Timur
  ('73.25','Angkona'),('73.25','Burau'),('73.25','Kalaena'),('73.25','Malili'),('73.25','Mangkutana'),
  ('73.25','Nuha'),('73.25','Tomoni'),('73.25','Tomoni Timur'),('73.25','Towuti'),('73.25','Wasuponda'),
  ('73.25','Wotu'),
  -- Toraja Utara
  ('73.26','Awan Rante Karua'),('73.26','Balusu'),('73.26','Bangkelekila'),('73.26','Baruppu'),
  ('73.26','Buntao'),('73.26','Buntu Pepasan'),('73.26','Dende Piongan Napo'),('73.26','Kapala Pitu'),
  ('73.26','Kesu'),('73.26','Nanggala'),('73.26','Rantebua'),('73.26','Rantepao'),('73.26','Rindingallo'),
  ('73.26','Sa''dan'),('73.26','Sanggalangi'),('73.26','Sesean'),('73.26','Sesean Suloara'),
  ('73.26','Sopai'),('73.26','Tallunglipu'),('73.26','Tikala'),('73.26','Tondon'),
  -- Kota Makassar
  ('73.71','Biringkanaya'),('73.71','Bontoala'),('73.71','Kepulauan Sangkarrang'),('73.71','Makassar'),
  ('73.71','Mamajang'),('73.71','Manggala'),('73.71','Mariso'),('73.71','Panakkukang'),
  ('73.71','Rappocini'),('73.71','Tallo'),('73.71','Tamalanrea'),('73.71','Tamalate'),
  ('73.71','Ujung Pandang'),('73.71','Ujung Tanah'),('73.71','Wajo'),
  -- Kota Parepare
  ('73.72','Bacukiki'),('73.72','Bacukiki Barat'),('73.72','Soreang'),('73.72','Ujung'),
  -- Kota Palopo
  ('73.73','Bara'),('73.73','Mungkajang'),('73.73','Sendana'),('73.73','Telluwanua'),('73.73','Wara'),
  ('73.73','Wara Barat'),('73.73','Wara Selatan'),('73.73','Wara Timur'),('73.73','Wara Utara')
) AS v(kode, nama)
JOIN kabupaten k ON k.kode = v.kode
ON CONFLICT (kabupaten_id, nama) DO NOTHING;

-- 3. data referensi
INSERT INTO kategori_bencana (kode, nama, deskripsi, warna) VALUES
  ('banjir',  'Banjir',        'Meluapnya air yang menggenangi daratan, permukiman, atau lahan.', '#38BDF8'),
  ('longsor', 'Tanah Longsor', 'Perpindahan material tanah/batuan menuruni lereng.',            '#D6A15C')
ON CONFLICT (kode) DO NOTHING;

INSERT INTO tingkat_risiko (kode, nama, urutan, warna, keterangan) VALUES
  ('rendah',  'Rendah',  1, '#22C55E', 'Dampak kecil dan terlokalisasi, aktivitas warga relatif normal.'),
  ('sedang',  'Sedang',  2, '#EAB308', 'Dampak terasa pada sebagian warga/akses, perlu pemantauan.'),
  ('tinggi',  'Tinggi',  3, '#F97316', 'Dampak luas, akses terganggu, berpotensi membutuhkan evakuasi.'),
  ('ekstrem', 'Ekstrem', 4, '#DC2626', 'Dampak sangat luas/berbahaya bagi keselamatan jiwa.')
ON CONFLICT (kode) DO NOTHING;

INSERT INTO tingkat_peringatan (kode, nama, urutan, warna, keterangan) VALUES
  ('waspada', 'Waspada', 1, '#FACC15', 'Potensi bencana mulai terlihat. Ikuti perkembangan informasi.'),
  ('siaga',   'Siaga',   2, '#FB923C', 'Potensi bencana meningkat. Siapkan perlengkapan dan rencana evakuasi.'),
  ('awas',    'Awas',    3, '#EF4444', 'Bencana sangat mungkin/sedang terjadi. Segera lakukan tindakan penyelamatan.')
ON CONFLICT (kode) DO NOTHING;

-- 4. akun pengguna demo
INSERT INTO users (nama, email, password_hash, role, kabupaten_id, no_hp)
SELECT v.nama, v.email, v.hash, v.role, kb.id, v.hp
FROM (VALUES
  ('Talista Aminarti', 'admin@siaga.id',              '$2b$10$LMQTw1Sb5YhfJagSrPUwoOOEQBRpe46ei3aUUd83fOtrT2eKeNKt2', 'admin',      NULL,    '081241100001'),
  ('Sora Alvian',      'admin2@siaga.id',             '$2b$10$LMQTw1Sb5YhfJagSrPUwoOOEQBRpe46ei3aUUd83fOtrT2eKeNKt2', 'admin',      NULL,    '081241100026'),
  ('Leonhart Espedor', 'petugasselayar@siaga.id',     '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.01', '081241100008'),
  ('Aura Resky',       'petugasbulukumba@siaga.id',   '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.02', '081241100009'),
  ('Serena Grayon',    'petugasbantaeng@siaga.id',    '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.03', '081241100010'),
  ('Salwa Lahamuddin', 'petugasjeneponto@siaga.id',   '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.04', '081241100011'),
  ('Nita Anindya',     'petugastakalar@siaga.id',     '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.05', '081241100012'),
  ('Aliyah Husna',     'petugasgowa@siaga.id',        '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.06', '081241100002'),
  ('Nur Aisyah AT',    'petugassinjai@siaga.id',      '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.07', '081241100013'),
  ('Gemini Aryasatya', 'petugasbone@siaga.id',        '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.08', '081241100014'),
  ('Rasya Mawar',      'petugasmaros@siaga.id',       '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.09', '081241100005'),
  ('Asa Wong',         'petugaspangkep@siaga.id',     '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.10', '081241100015'),
  ('Ayu Carmenita',    'petugasbarru@siaga.id',       '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.11', '081241100016'),
  ('Kang Haerin',      'petugassoppeng@siaga.id',     '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.12', '081241100017'),
  ('Rasyida Ummul',    'petugaswajo@siaga.id',        '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.13', '081241100007'),
  ('Kim Minji',        'petugassidrap@siaga.id',      '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.14', '081241100018'),
  ('Danielle Marsh',   'petugaspinrang@siaga.id',     '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.15', '081241100019'),
  ('Lee Hyein',        'petugasenrekang@siaga.id',    '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.16', '081241100020'),
  ('Kim Stella',       'petugasluwu@siaga.id',        '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.17', '081241100021'),
  ('Daia Grayon',      'petugastoraja@siaga.id',      '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.18', '081241100006'),
  ('Joenathan',        'petugasluwuutara@siaga.id',   '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.22', '081241100004'),
  ('Lee Dain',         'petugasluwutimur@siaga.id',   '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.25', '081241100022'),
  ('Yu Haram',         'petugastorajautara@siaga.id', '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.26', '081241100023'),
  ('Ludwig Elysium',   'petugasmakassar@siaga.id',    '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.71', '081241100003'),
  ('Claire Aurelia',   'petugasmakassar2@siaga.id',   '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.71', '081241100027'),
  ('Yoo Jaeyi',        'petugasparepare@siaga.id',    '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.72', '081241100024'),
  ('Kim Harry',        'petugaspalopo@siaga.id',      '$2b$10$64fc3/NWHwLGXp.5c/I7G.dIX/CVjJP7k3uN6c0Gbu9HfMGIYdHSK', 'petugas',    '73.73', '081241100025'),
  ('Hanni Pham',       'warga@gmail.com',             '$2b$10$ho/L/Crdgm.ieL9.5nOoRuuKapXPpabPjqekhuyW507ZmjHDOdXp.', 'masyarakat', NULL,    '085299100001')
) AS v(nama, email, hash, role, kode_kab, hp)
LEFT JOIN kabupaten kb ON kb.kode = v.kode_kab
-- akun yang sudah ada (mungkin sudah diubah lewat web) dibiarkan
ON CONFLICT (email) DO NOTHING;

-- Wilayah pantauan contoh, hanya untuk akun yang belum punya pantauan sama sekali
-- (wilayah yang sudah dilepas/ditambah lewat web tidak dikembalikan)
INSERT INTO wilayah_pantauan (user_id, kabupaten_id)
SELECT u.id, k.id
FROM (VALUES
  ('warga@gmail.com', '73.06'),
  ('warga@gmail.com', '73.09')
) AS v(email, kode)
JOIN users u ON u.email = v.email
JOIN kabupaten k ON k.kode = v.kode
WHERE NOT EXISTS (SELECT 1 FROM wilayah_pantauan wp WHERE wp.user_id = u.id)
ON CONFLICT DO NOTHING;

INSERT INTO preferensi_notifikasi (user_id)
SELECT id FROM users WHERE role = 'masyarakat'
ON CONFLICT (user_id) DO NOTHING;

-- 5. dataset simulasi kejadian
-- Penanda: apakah data simulasi baru pertama kali dimasukkan pada run ini.
-- Isi turunannya (detail, dampak, penanganan, riwayat, wilayah peringatan) hanya diisi bila ya,
-- supaya perubahan yang sudah dibuat lewat web tidak dikembalikan.
CREATE TEMP TABLE seed_status ON COMMIT DROP AS
SELECT NOT EXISTS (SELECT 1 FROM kejadian WHERE is_simulasi = TRUE)   AS kejadian_baru,
       NOT EXISTS (SELECT 1 FROM peringatan WHERE is_simulasi = TRUE) AS peringatan_baru;

CREATE TEMP TABLE seed_kejadian (
  ref          VARCHAR(5),
  jenis        VARCHAR(20),
  kab          VARCHAR(5),
  kec          VARCHAR(100),
  desa         VARCHAR(100),
  alamat       TEXT,
  lat          NUMERIC(9,6),
  lng          NUMERIC(9,6),
  umur         INTERVAL,       -- berapa lama yang lalu kejadian terjadi
  judul        VARCHAR(200),
  deskripsi    TEXT,
  risiko       VARCHAR(20),
  status       VARCHAR(20),
  terdampak    TEXT,
  pencatat     VARCHAR(150),
  tinggi_air   INTEGER,
  genangan     VARCHAR(20),
  luas_ha      NUMERIC(10,2),
  jml_wilayah  INTEGER,
  akses        VARCHAR(20),
  dampak       TEXT,
  kondisi_ls   VARCHAR(20),
  material     VARCHAR(100)
) ON COMMIT DROP;

INSERT INTO seed_kejadian VALUES
('K01', 'banjir', '73.06', 'Somba Opu', 'Kelurahan Sungguminasa', 'Permukiman sekitar bantaran Sungai Jeneberang', -5.205, 119.455, '5 hours', '[Simulasi] Banjir di Kelurahan Sungguminasa, Somba Opu', 'Hujan deras sejak dini hari menyebabkan air meluap ke permukiman dekat bantaran sungai. Warga mulai memindahkan barang ke tempat yang lebih tinggi.', 'tinggi', 'aktif', 'Sekitar 120 rumah di 3 RW tergenang', 'petugasgowa@siaga.id', 80, 'meningkat', 35.5, 3, 'terbatas', 'Sebagian warga mengungsi ke masjid terdekat', NULL, NULL),
('K02', 'banjir', '73.06', 'Pallangga', NULL, 'Jalan poros Pallangga', -5.245, 119.445, '9 hours', '[Simulasi] Genangan banjir di Kecamatan Pallangga', 'Genangan setinggi lutut orang dewasa di ruas jalan poros dan permukiman dataran rendah.', 'sedang', 'aktif', 'Ruas jalan poros dan 2 dusun', 'petugasgowa@siaga.id', 45, 'tetap', 12, 2, 'terbatas', 'Arus lalu lintas melambat', NULL, NULL),
('K03', 'longsor', '73.06', 'Tinggimoncong', NULL, 'Jalur Malino – Sinjai, km 7', -5.24, 119.88, '1 day 2 hours', '[Simulasi] Longsor menutup jalur Malino', 'Material tanah dan batu menutup separuh badan jalan setelah hujan berkepanjangan.', 'tinggi', 'penanganan', 'Jalan provinsi sepanjang 30 meter', 'petugasgowa@siaga.id', NULL, NULL, 0.4, 1, 'terputus', 'Kendaraan roda empat belum dapat melintas', 'berpotensi_susulan', 'Tanah dan batuan'),
('K04', 'banjir', '73.71', 'Manggala', 'Kelurahan Antang', 'Perumahan di sekitar Sungai Tallo', -5.168, 119.493, '14 hours', '[Simulasi] Banjir di Kelurahan Antang, Manggala', 'Debit air Sungai Tallo naik sehingga beberapa kompleks perumahan tergenang.', 'tinggi', 'aktif', '4 kompleks perumahan', 'petugasmakassar@siaga.id', 100, 'meningkat', 40, 4, 'terputus', 'Posko pengungsian dibuka di sekolah terdekat', NULL, NULL),
('K05', 'banjir', '73.71', 'Biringkanaya', 'Kelurahan Sudiang', 'Permukiman dekat saluran drainase utama', -5.085, 119.515, '1 day 6 hours', '[Simulasi] Banjir di Kelurahan Sudiang', 'Saluran drainase tidak mampu menampung air hujan sehingga permukiman tergenang.', 'sedang', 'penanganan', '2 RW', 'petugasmakassar@siaga.id', 50, 'surut', 10, 2, 'terbatas', 'Aktivitas warga sebagian terganggu', NULL, NULL),
('K06', 'banjir', '73.71', 'Tamalanrea', NULL, 'Kawasan jalan utama Tamalanrea', -5.13, 119.495, '2 days', '[Simulasi] Genangan di kawasan Tamalanrea', 'Genangan air di jalan utama dan beberapa lorong permukiman.', 'rendah', 'penanganan', 'Jalan utama dan lorong sekitar', 'petugasmakassar@siaga.id', 30, 'surut', 5, 1, 'terbatas', NULL, NULL, NULL),
('K07', 'banjir', '73.09', 'Turikale', NULL, 'Permukiman di sekitar Sungai Maros', -4.995, 119.575, '20 hours', '[Simulasi] Banjir di Kecamatan Turikale', 'Luapan Sungai Maros menggenangi permukiman dan sawah warga.', 'sedang', 'aktif', 'Permukiman dan sawah di 2 kelurahan', 'petugasmaros@siaga.id', 60, 'meningkat', 55, 2, 'terbatas', 'Beberapa sawah terancam gagal panen', NULL, NULL),
('K08', 'banjir', '73.09', 'Mandai', NULL, 'Kawasan permukiman Mandai', -5.06, 119.54, '3 days', '[Simulasi] Banjir di Kecamatan Mandai', 'Hujan intensitas tinggi menyebabkan genangan di kawasan permukiman.', 'sedang', 'penanganan', '3 dusun', 'petugasmaros@siaga.id', 55, 'surut', 20, 3, 'terbatas', NULL, NULL, NULL),
('K09', 'banjir', '73.22', 'Masamba', NULL, 'Bantaran Sungai Masamba', -2.555, 120.33, '11 hours', '[Simulasi] Banjir di Kecamatan Masamba', 'Sungai Masamba meluap setelah hujan lebat di wilayah hulu. Arus air cukup deras.', 'ekstrem', 'aktif', '5 desa/kelurahan', 'petugasluwuutara@siaga.id', 150, 'meningkat', 120, 5, 'terputus', 'Ratusan warga mengungsi, akses jalan terputus', NULL, NULL),
('K10', 'longsor', '73.22', 'Rongkong', NULL, 'Jalan poros Sabbang – Rongkong', -2.37, 120.12, '1 day', '[Simulasi] Longsor di jalur Sabbang – Rongkong', 'Tebing di sisi jalan longsor dan menutup seluruh badan jalan.', 'tinggi', 'aktif', 'Akses 3 desa terisolasi', 'petugasluwuutara@siaga.id', NULL, NULL, 0.6, 3, 'terputus', 'Distribusi logistik terhambat', 'bergerak', 'Tanah, batu, dan pohon'),
('K11', 'longsor', '73.22', 'Baebunta', NULL, 'Perbukitan Baebunta', -2.6, 120.26, '2 days 4 hours', '[Simulasi] Longsor di perbukitan Baebunta', 'Longsoran kecil di lereng perbukitan dekat kebun warga.', 'sedang', 'penanganan', 'Kebun warga', 'petugasluwuutara@siaga.id', NULL, NULL, 0.3, 1, 'normal', NULL, 'stabil', 'Tanah'),
('K12', 'longsor', '73.18', 'Makale', NULL, 'Lereng di pinggiran kota Makale', -3.1, 119.86, '16 hours', '[Simulasi] Longsor di lereng Makale', 'Longsor terjadi di lereng dekat permukiman setelah hujan terus-menerus selama dua hari.', 'tinggi', 'aktif', '6 rumah terancam', 'petugastoraja@siaga.id', NULL, NULL, 0.5, 1, 'terbatas', 'Warga di sekitar lereng diminta mengungsi sementara', 'berpotensi_susulan', 'Tanah liat'),
('K13', 'longsor', '73.26', 'Rantepao', NULL, 'Jalan menuju objek wisata', -2.965, 119.9, '1 day 8 hours', '[Simulasi] Longsor di ruas jalan Rantepao', 'Material longsor menutup sebagian ruas jalan menuju kawasan wisata.', 'sedang', 'penanganan', 'Ruas jalan kabupaten', 'admin@siaga.id', NULL, NULL, 0.2, 1, 'terbatas', NULL, 'stabil', 'Tanah dan batu'),
('K14', 'longsor', '73.16', 'Baraka', NULL, 'Jalan poros Baraka', -3.42, 119.91, '2 days 10 hours', '[Simulasi] Longsor di jalan poros Baraka', 'Longsoran menutup jalan poros kecamatan.', 'tinggi', 'penanganan', 'Akses 2 desa', 'admin@siaga.id', NULL, NULL, 0.4, 2, 'terputus', 'Alat berat dikerahkan', 'berpotensi_susulan', 'Tanah dan batuan'),
('K15', 'banjir', '73.13', 'Tempe', NULL, 'Permukiman pinggir Danau Tempe', -4.13, 120.03, '4 days', '[Simulasi] Banjir luapan Danau Tempe', 'Permukaan Danau Tempe naik dan menggenangi permukiman di sekitarnya.', 'tinggi', 'aktif', 'Permukiman di 4 kelurahan', 'petugaswajo@siaga.id', 120, 'tetap', 300, 4, 'terbatas', 'Warga beraktivitas menggunakan perahu', NULL, NULL),
('K16', 'banjir', '73.13', 'Sabbangparu', NULL, 'Desa-desa sekitar danau', -4.1, 119.98, '4 days 6 hours', '[Simulasi] Banjir di Kecamatan Sabbangparu', 'Genangan air akibat luapan danau merendam sawah dan permukiman.', 'sedang', 'penanganan', 'Sawah dan 2 desa', 'petugaswajo@siaga.id', 70, 'tetap', 150, 2, 'terbatas', NULL, NULL, NULL),
('K17', 'banjir', '73.14', 'Panca Lautang', NULL, 'Permukiman dekat danau', -3.99, 119.9, '5 days', '[Simulasi] Banjir di Kecamatan Panca Lautang', 'Air danau meluap dan merendam permukiman dataran rendah.', 'sedang', 'penanganan', '3 desa', 'admin@siaga.id', 60, 'surut', 80, 3, 'terbatas', NULL, NULL, NULL),
('K18', 'banjir', '73.25', 'Burau', NULL, 'Permukiman dekat sungai', -2.73, 120.8, '3 days 2 hours', '[Simulasi] Banjir di Kecamatan Burau', 'Sungai meluap ke permukiman setelah hujan deras.', 'sedang', 'penanganan', '2 desa', 'admin@siaga.id', 50, 'surut', 25, 2, 'terbatas', NULL, NULL, NULL),
('K19', 'longsor', '73.73', 'Mungkajang', NULL, 'Lereng perbukitan Mungkajang', -3.02, 120.17, '6 days', '[Simulasi] Longsor di Kecamatan Mungkajang', 'Longsoran dari lereng bukit menimpa kebun dan sebagian jalan lingkungan.', 'sedang', 'penanganan', 'Jalan lingkungan', 'admin@siaga.id', NULL, NULL, 0.25, 1, 'terbatas', NULL, 'stabil', 'Tanah'),
('K20', 'banjir', '73.06', 'Bontonompo', NULL, 'Desa-desa dataran rendah', -5.355, 119.45, '25 days', '[Simulasi] Banjir di Kecamatan Bontonompo', 'Genangan akibat hujan deras merendam sawah dan permukiman.', 'sedang', 'selesai', '4 desa', 'petugasgowa@siaga.id', 50, 'surut', 90, 4, 'normal', NULL, NULL, NULL),
('K21', 'longsor', '73.06', 'Bungaya', NULL, 'Jalan desa', -5.33, 119.76, '40 days', '[Simulasi] Longsor di Kecamatan Bungaya', 'Longsoran kecil menutup jalan desa.', 'rendah', 'selesai', 'Jalan desa', 'petugasgowa@siaga.id', NULL, NULL, 0.1, 1, 'normal', NULL, 'stabil', 'Tanah'),
('K22', 'longsor', '73.06', 'Parangloe', NULL, 'Lereng di dekat permukiman', -5.21, 119.6, '75 days', '[Simulasi] Longsor di Kecamatan Parangloe', 'Lereng di belakang permukiman longsor setelah hujan.', 'sedang', 'selesai', '3 rumah', 'petugasgowa@siaga.id', NULL, NULL, 0.2, 1, 'normal', 'Rumah rusak ringan', 'stabil', 'Tanah'),
('K23', 'banjir', '73.06', 'Somba Opu', NULL, 'Kawasan perumahan', -5.215, 119.47, '120 days', '[Simulasi] Banjir di kawasan perumahan Somba Opu', 'Genangan di kawasan perumahan setelah hujan lebat.', 'rendah', 'selesai', '1 kompleks perumahan', 'petugasgowa@siaga.id', 30, 'surut', 4, 1, 'normal', NULL, NULL, NULL),
('K24', 'banjir', '73.06', 'Bajeng', NULL, 'Persawahan Bajeng', -5.3, 119.47, '330 days', '[Simulasi] Banjir di Kecamatan Bajeng', 'Luapan sungai merendam areal persawahan.', 'sedang', 'selesai', 'Persawahan 3 desa', 'petugasgowa@siaga.id', 60, 'surut', 200, 3, 'normal', NULL, NULL, NULL),
('K25', 'banjir', '73.71', 'Tamalate', NULL, 'Permukiman pesisir', -5.18, 119.41, '35 days', '[Simulasi] Banjir di Kecamatan Tamalate', 'Genangan akibat hujan bersamaan dengan pasang air laut.', 'sedang', 'selesai', '2 kelurahan', 'petugasmakassar@siaga.id', 40, 'surut', 15, 2, 'normal', NULL, NULL, NULL),
('K26', 'banjir', '73.71', 'Panakkukang', NULL, 'Jalan dan permukiman', -5.155, 119.445, '60 days', '[Simulasi] Banjir di Kecamatan Panakkukang', 'Drainase tersumbat sehingga terjadi genangan.', 'rendah', 'selesai', 'Jalan utama', 'petugasmakassar@siaga.id', 25, 'surut', 3, 1, 'normal', NULL, NULL, NULL),
('K27', 'banjir', '73.71', 'Manggala', NULL, 'Perumahan', -5.172, 119.5, '340 days', '[Simulasi] Banjir besar di Kecamatan Manggala', 'Banjir berhari-hari akibat curah hujan tinggi dan luapan sungai.', 'ekstrem', 'selesai', '6 kompleks perumahan', 'petugasmakassar@siaga.id', 170, 'surut', 80, 6, 'normal', 'Ratusan warga sempat mengungsi', NULL, NULL),
('K28', 'banjir', '73.71', 'Biringkanaya', NULL, 'Permukiman', -5.09, 119.52, '300 days', '[Simulasi] Banjir di Kecamatan Biringkanaya', 'Genangan di permukiman dan jalan akibat hujan deras.', 'tinggi', 'selesai', '3 kelurahan', 'petugasmakassar@siaga.id', 90, 'surut', 30, 3, 'normal', NULL, NULL, NULL),
('K29', 'banjir', '73.09', 'Bantimurung', NULL, 'Permukiman dekat sungai', -5.03, 119.68, '50 days', '[Simulasi] Banjir di Kecamatan Bantimurung', 'Sungai meluap setelah hujan deras di hulu.', 'sedang', 'selesai', '2 desa', 'petugasmaros@siaga.id', 50, 'surut', 20, 2, 'normal', NULL, NULL, NULL),
('K30', 'banjir', '73.09', 'Lau', NULL, 'Persawahan', -4.99, 119.54, '310 days', '[Simulasi] Banjir di Kecamatan Lau', 'Areal persawahan dan permukiman tergenang.', 'tinggi', 'selesai', '4 desa', 'petugasmaros@siaga.id', 100, 'surut', 250, 4, 'normal', NULL, NULL, NULL),
('K31', 'banjir', '73.22', 'Sabbang', NULL, 'Permukiman', -2.68, 120.2, '45 days', '[Simulasi] Banjir di Kecamatan Sabbang', 'Air sungai meluap ke permukiman.', 'sedang', 'selesai', '2 desa', 'petugasluwuutara@siaga.id', 60, 'surut', 30, 2, 'normal', NULL, NULL, NULL),
('K32', 'longsor', '73.22', 'Seko', NULL, 'Jalan poros Seko', -2.15, 119.95, '90 days', '[Simulasi] Longsor di jalan poros Seko', 'Longsor menutup jalan poros menuju Seko.', 'tinggi', 'selesai', 'Akses kecamatan', 'petugasluwuutara@siaga.id', NULL, NULL, 0.5, 1, 'normal', 'Akses sempat terputus 3 hari', 'stabil', 'Tanah dan batu'),
('K33', 'banjir', '73.22', 'Masamba', NULL, 'Bantaran sungai', -2.56, 120.32, '320 days', '[Simulasi] Banjir bandang di Kecamatan Masamba', 'Banjir bandang membawa lumpur dan material kayu.', 'ekstrem', 'selesai', '5 desa', 'petugasluwuutara@siaga.id', 200, 'surut', 300, 5, 'normal', 'Kerusakan rumah dan fasilitas umum', NULL, NULL),
('K34', 'longsor', '73.17', 'Latimojong', NULL, 'Jalan desa di pegunungan', -3.38, 120.08, '30 days', '[Simulasi] Longsor di Kecamatan Latimojong', 'Longsor di jalan desa pegunungan.', 'tinggi', 'selesai', 'Akses 2 desa', 'admin@siaga.id', NULL, NULL, 0.3, 2, 'normal', NULL, 'stabil', 'Tanah dan batu'),
('K35', 'banjir', '73.17', 'Suli', NULL, 'Permukiman', -3.48, 120.3, '100 days', '[Simulasi] Banjir di Kecamatan Suli', 'Sungai meluap ke permukiman.', 'sedang', 'selesai', '2 desa', 'admin@siaga.id', 50, 'surut', 35, 2, 'normal', NULL, NULL, NULL),
('K36', 'longsor', '73.17', 'Bajo Barat', NULL, 'Lereng perbukitan', -3.35, 120.15, '280 days', '[Simulasi] Longsor di Kecamatan Bajo Barat', 'Longsor di lereng dekat kebun warga.', 'sedang', 'selesai', 'Kebun warga', 'admin@siaga.id', NULL, NULL, 0.2, 1, 'normal', NULL, 'stabil', 'Tanah'),
('K37', 'longsor', '73.18', 'Mengkendek', NULL, 'Jalan poros', -3.15, 119.89, '55 days', '[Simulasi] Longsor di Kecamatan Mengkendek', 'Longsor menutup sebagian jalan poros.', 'sedang', 'selesai', 'Ruas jalan', 'petugastoraja@siaga.id', NULL, NULL, 0.2, 1, 'normal', NULL, 'stabil', 'Tanah dan batu'),
('K38', 'longsor', '73.18', 'Bittuang', NULL, 'Lereng permukiman', -3.08, 119.65, '260 days', '[Simulasi] Longsor di Kecamatan Bittuang', 'Longsor merusak beberapa rumah di lereng.', 'tinggi', 'selesai', '4 rumah', 'petugastoraja@siaga.id', NULL, NULL, 0.4, 1, 'normal', 'Rumah rusak berat', 'stabil', 'Tanah liat'),
('K39', 'longsor', '73.26', 'Sesean', NULL, 'Jalan desa', -2.92, 119.86, '150 days', '[Simulasi] Longsor di Kecamatan Sesean', 'Longsoran kecil di jalan desa.', 'rendah', 'selesai', 'Jalan desa', 'admin@siaga.id', NULL, NULL, 0.1, 1, 'normal', NULL, 'stabil', 'Tanah'),
('K40', 'longsor', '73.16', 'Enrekang', NULL, 'Jalan poros', -3.56, 119.78, '200 days', '[Simulasi] Longsor di Kecamatan Enrekang', 'Longsor di tebing jalan poros.', 'sedang', 'selesai', 'Ruas jalan poros', 'admin@siaga.id', NULL, NULL, 0.3, 1, 'normal', NULL, 'stabil', 'Batuan'),
('K41', 'banjir', '73.15', 'Watang Sawitto', NULL, 'Permukiman', -3.79, 119.65, '70 days', '[Simulasi] Banjir di Kecamatan Watang Sawitto', 'Genangan di permukiman dan persawahan.', 'sedang', 'selesai', '3 kelurahan', 'admin@siaga.id', 50, 'surut', 60, 3, 'normal', NULL, NULL, NULL),
('K42', 'banjir', '73.15', 'Duampanua', NULL, 'Persawahan', -3.66, 119.62, '290 days', '[Simulasi] Banjir di Kecamatan Duampanua', 'Luapan sungai merendam persawahan.', 'tinggi', 'selesai', 'Persawahan 4 desa', 'admin@siaga.id', 90, 'surut', 400, 4, 'normal', NULL, NULL, NULL),
('K43', 'banjir', '73.72', 'Bacukiki', NULL, 'Permukiman', -4.03, 119.66, '110 days', '[Simulasi] Banjir di Kecamatan Bacukiki', 'Genangan akibat hujan deras.', 'rendah', 'selesai', '1 kelurahan', 'admin@siaga.id', 30, 'surut', 5, 1, 'normal', NULL, NULL, NULL),
('K44', 'banjir', '73.08', 'Tanete Riattang', NULL, 'Kawasan kota Watampone', -4.54, 120.33, '85 days', '[Simulasi] Banjir di Kota Watampone', 'Genangan di kawasan kota akibat hujan deras.', 'sedang', 'selesai', '2 kelurahan', 'admin@siaga.id', 40, 'surut', 15, 2, 'normal', NULL, NULL, NULL),
('K45', 'banjir', '73.08', 'Cenrana', NULL, 'Permukiman pinggir sungai', -4.35, 120.3, '240 days', '[Simulasi] Banjir di Kecamatan Cenrana', 'Luapan Sungai Cenrana merendam permukiman.', 'tinggi', 'selesai', '4 desa', 'admin@siaga.id', 100, 'surut', 180, 4, 'normal', NULL, NULL, NULL),
('K46', 'longsor', '73.07', 'Sinjai Barat', NULL, 'Jalan poros', -5.18, 120.03, '130 days', '[Simulasi] Longsor di Kecamatan Sinjai Barat', 'Longsor menutup jalan poros antarkecamatan.', 'sedang', 'selesai', 'Ruas jalan', 'admin@siaga.id', NULL, NULL, 0.2, 1, 'normal', NULL, 'stabil', 'Tanah'),
('K47', 'banjir', '73.07', 'Sinjai Utara', NULL, 'Kawasan kota', -5.12, 120.25, '210 days', '[Simulasi] Banjir di Kecamatan Sinjai Utara', 'Genangan di kawasan kota.', 'sedang', 'selesai', '2 kelurahan', 'admin@siaga.id', 50, 'surut', 20, 2, 'normal', NULL, NULL, NULL),
('K48', 'longsor', '73.02', 'Kindang', NULL, 'Lereng perbukitan', -5.38, 120.07, '160 days', '[Simulasi] Longsor di Kecamatan Kindang', 'Longsor di lereng perbukitan dekat kebun.', 'rendah', 'selesai', 'Kebun warga', 'admin@siaga.id', NULL, NULL, 0.1, 1, 'normal', NULL, 'stabil', 'Tanah'),
('K49', 'longsor', '73.03', 'Uluere', NULL, 'Jalan desa', -5.37, 119.93, '180 days', '[Simulasi] Longsor di Kecamatan Uluere', 'Longsor kecil di jalan desa dataran tinggi.', 'rendah', 'selesai', 'Jalan desa', 'admin@siaga.id', NULL, NULL, 0.1, 1, 'normal', NULL, 'stabil', 'Tanah'),
('K50', 'banjir', '73.04', 'Binamu', NULL, 'Kawasan kota', -5.68, 119.73, '250 days', '[Simulasi] Banjir di Kecamatan Binamu', 'Genangan setelah hujan lebat.', 'rendah', 'selesai', '1 kelurahan', 'admin@siaga.id', 30, 'surut', 8, 1, 'normal', NULL, NULL, NULL),
('K51', 'banjir', '73.05', 'Polombangkeng Utara', NULL, 'Persawahan', -5.35, 119.52, '235 days', '[Simulasi] Banjir di Kecamatan Polombangkeng Utara', 'Luapan sungai merendam persawahan.', 'sedang', 'selesai', 'Persawahan 2 desa', 'admin@siaga.id', 50, 'surut', 120, 2, 'normal', NULL, NULL, NULL),
('K52', 'banjir', '73.10', 'Pangkajene', NULL, 'Permukiman', -4.83, 119.55, '270 days', '[Simulasi] Banjir di Kecamatan Pangkajene', 'Genangan di permukiman dekat sungai.', 'sedang', 'selesai', '2 kelurahan', 'admin@siaga.id', 50, 'surut', 18, 2, 'normal', NULL, NULL, NULL),
('K53', 'banjir', '73.11', 'Barru', NULL, 'Permukiman', -4.42, 119.62, '190 days', '[Simulasi] Banjir di Kecamatan Barru', 'Genangan akibat hujan deras.', 'rendah', 'selesai', '1 kelurahan', 'admin@siaga.id', 30, 'surut', 6, 1, 'normal', NULL, NULL, NULL),
('K54', 'banjir', '73.12', 'Marioriawa', NULL, 'Permukiman dekat danau', -4.1, 119.85, '140 days', '[Simulasi] Banjir di Kecamatan Marioriawa', 'Air danau naik dan menggenangi permukiman.', 'sedang', 'selesai', '2 desa', 'admin@siaga.id', 60, 'surut', 70, 2, 'normal', NULL, NULL, NULL),
('K55', 'banjir', '73.01', 'Benteng', NULL, 'Kawasan kota', -6.12, 120.46, '220 days', '[Simulasi] Genangan di Kecamatan Benteng', 'Genangan singkat setelah hujan deras.', 'rendah', 'selesai', 'Jalan utama', 'admin@siaga.id', 20, 'surut', 2, 1, 'normal', NULL, NULL, NULL);

-- Kejadian simulasi dimasukkan hanya jika belum pernah dimasukkan
INSERT INTO kejadian (kategori_id, judul, kabupaten_id, kecamatan_id, desa_kelurahan, alamat,
                      latitude, longitude, waktu_kejadian, deskripsi, tingkat_risiko_id, status,
                      wilayah_terdampak, is_simulasi, created_by, created_at, updated_at)
SELECT kt.id, s.judul, kb.id, kc.id, s.desa, s.alamat,
       s.lat, s.lng, NOW() - s.umur, s.deskripsi, tr.id, s.status,
       s.terdampak, TRUE, u.id, NOW() - s.umur + INTERVAL '30 minutes', NOW() - s.umur + INTERVAL '30 minutes'
FROM seed_kejadian s
JOIN kategori_bencana kt ON kt.kode = s.jenis
JOIN kabupaten kb        ON kb.kode = s.kab
JOIN kecamatan kc        ON kc.kabupaten_id = kb.id AND kc.nama = s.kec
JOIN tingkat_risiko tr   ON tr.kode = s.risiko
JOIN users u             ON u.email = s.pencatat
WHERE NOT EXISTS (SELECT 1 FROM kejadian WHERE is_simulasi = TRUE)
ORDER BY s.umur DESC;

INSERT INTO detail_banjir (kejadian_id, ketinggian_air_cm, kondisi_genangan, luas_terdampak_ha,
                           jumlah_wilayah_terdampak, akses_jalan, dampak_masyarakat)
SELECT k.id, s.tinggi_air, s.genangan, s.luas_ha, s.jml_wilayah, s.akses, s.dampak
FROM seed_kejadian s
JOIN kejadian k ON k.judul = s.judul AND k.is_simulasi = TRUE
WHERE s.jenis = 'banjir' AND (SELECT kejadian_baru FROM seed_status)
ON CONFLICT (kejadian_id) DO NOTHING;

INSERT INTO detail_longsor (kejadian_id, kondisi_longsoran, luas_terdampak_ha, akses_jalan,
                            material, dampak_sekitar)
SELECT k.id, s.kondisi_ls, s.luas_ha, s.akses, s.material, s.dampak
FROM seed_kejadian s
JOIN kejadian k ON k.judul = s.judul AND k.is_simulasi = TRUE
WHERE s.jenis = 'longsor' AND (SELECT kejadian_baru FROM seed_status)
ON CONFLICT (kejadian_id) DO NOTHING;

-- 5a. dampak (korban, pengungsi, kerusakan rumah & fasilitas umum)
CREATE TEMP TABLE seed_dampak (
  ref VARCHAR(5), meninggal INTEGER, hilang INTEGER, luka INTEGER, mengungsi INTEGER,
  kk INTEGER, jiwa INTEGER, terendam INTEGER, ringan INTEGER, sedang INTEGER, berat INTEGER,
  fasum TEXT, posko VARCHAR(200), kebutuhan TEXT
) ON COMMIT DROP;

INSERT INTO seed_dampak VALUES
('K01', 0, 0, 2, 253, 318, 1206, 301, 16, 0, 0, '2 sekolah dan 1 puskesmas pembantu terendam', 'SD Inpres Somba Opu', 'Tenda keluarga, matras, dan lampu darurat'),
('K02', 0, 0, 0, 37, 113, 445, 99, 0, 0, 0, 'Jembatan desa tidak dapat dilalui kendaraan', 'Gedung Serbaguna Pallangga', 'Pompa air dan alat kebersihan untuk pascagenangan'),
('K03', 0, 0, 1, 30, 13, 53, 0, 3, 3, 1, 'Jalan kabupaten tertutup material', 'Masjid Nurul Huda', 'Alat berat tambahan dan bahan bakar'),
('K04', 0, 0, 0, 166, 262, 989, 234, 12, 0, 0, 'Jalan desa ±800 m tergenang', 'Kantor Camat Manggala', 'Tenda keluarga, matras, dan lampu darurat'),
('K05', 0, 0, 0, 23, 75, 267, 62, 0, 0, 0, '1 sekolah dasar terendam', 'Masjid Nurul Huda', 'Perahu karet, pelampung, makanan siap saji, air bersih'),
('K06', 0, 0, 0, 0, 8, 28, 6, 0, 0, 0, NULL, NULL, 'Tenda keluarga, matras, dan lampu darurat'),
('K07', 0, 0, 0, 19, 62, 216, 47, 0, 0, 0, 'Jembatan desa tidak dapat dilalui kendaraan', 'Balai Desa Turikale', 'Selimut, tikar, popok bayi, dan pembalut'),
('K08', 0, 0, 0, 33, 112, 412, 87, 0, 0, 0, 'Jembatan desa tidak dapat dilalui kendaraan', 'Balai Desa Mandai', 'Tenda keluarga, matras, dan lampu darurat'),
('K09', 0, 0, 5, 1057, 537, 2058, 430, 28, 7, 0, '1 pasar tradisional terendam', 'SD Inpres Masamba', 'Tenda keluarga, matras, dan lampu darurat'),
('K10', 0, 0, 2, 28, 21, 76, 0, 6, 3, 3, 'Jaringan pipa air bersih terputus', 'Masjid Al-Ikhlas', 'Tenda pengungsian dan matras'),
('K11', 0, 0, 0, 2, 9, 32, 0, 3, 1, 1, 'Saluran irigasi tertimbun', 'Kantor Camat Baebunta', 'Tenda pengungsian dan matras'),
('K12', 0, 0, 1, 24, 21, 77, 0, 6, 6, 3, 'Saluran irigasi tertimbun', 'Masjid Nurul Huda', 'Tenda pengungsian dan matras'),
('K13', 0, 0, 0, 9, 14, 55, 0, 3, 2, 1, 'Tiang listrik roboh, aliran listrik padam di 1 dusun', 'Masjid Nurul Huda', 'Terpal penutup retakan, karung pasir, dan senter'),
('K14', 0, 0, 2, 19, 13, 53, 0, 3, 5, 4, 'Jalan kabupaten tertutup material', 'SMP Negeri 2 Baraka', 'Makanan siap saji dan air bersih untuk warga terisolasi'),
('K15', 0, 0, 1, 179, 303, 1050, 269, 10, 0, 0, '1 sekolah dasar terendam', 'Masjid Al-Ikhlas', 'Tenda keluarga, matras, dan lampu darurat'),
('K16', 0, 0, 0, 8, 41, 154, 35, 0, 0, 0, 'Jalan desa ±800 m tergenang', 'Kantor Camat Sabbangparu', 'Tenda keluarga, matras, dan lampu darurat'),
('K17', 0, 0, 0, 32, 81, 294, 69, 0, 0, 0, 'Jalan desa ±800 m tergenang', 'SMP Negeri 2 Panca Lautang', 'Pompa air dan alat kebersihan untuk pascagenangan'),
('K18', 0, 0, 0, 3, 46, 177, 35, 0, 0, 0, '1 sekolah dasar terendam', 'SMP Negeri 2 Burau', 'Air bersih, obat-obatan (diare, gatal-gatal), dan makanan siap saji'),
('K19', 0, 0, 0, 6, 7, 26, 0, 2, 0, 1, 'Saluran irigasi tertimbun', 'SD Inpres Mungkajang', 'Makanan siap saji dan air bersih untuk warga terisolasi'),
('K20', 0, 0, 0, 1, 85, 321, 79, 0, 0, 0, '2 sekolah dan 1 puskesmas pembantu terendam', 'SD Inpres Bontonompo', NULL),
('K21', 0, 0, 0, 0, 2, 8, 0, 1, 0, 0, NULL, NULL, NULL),
('K22', 0, 0, 0, 15, 16, 58, 0, 2, 1, 1, 'Jaringan pipa air bersih terputus', 'Gedung Serbaguna Parangloe', NULL),
('K23', 0, 0, 0, 0, 22, 82, 16, 0, 0, 0, NULL, NULL, NULL),
('K24', 0, 0, 0, 13, 128, 454, 115, 0, 0, 0, '1 pasar tradisional terendam', 'Gedung Serbaguna Bajeng', NULL),
('K25', 0, 0, 0, 39, 149, 549, 134, 0, 0, 0, '1 sekolah dasar terendam', 'Masjid Nurul Huda', NULL),
('K26', 0, 0, 0, 0, 27, 102, 25, 0, 0, 0, NULL, NULL, NULL),
('K27', 0, 0, 4, 1709, 1321, 5046, 1153, 51, 15, 0, '1 masjid dan 1 posyandu terendam', 'Masjid Al-Ikhlas', NULL),
('K28', 0, 0, 1, 199, 325, 1178, 261, 13, 0, 0, 'Jembatan desa tidak dapat dilalui kendaraan', 'Kantor Camat Biringkanaya', NULL),
('K29', 0, 0, 0, 29, 120, 417, 96, 0, 0, 0, '1 sekolah dasar terendam', 'Balai Desa Bantimurung', NULL),
('K30', 0, 0, 0, 486, 411, 1479, 387, 14, 0, 0, 'Jalan desa ±800 m tergenang', 'Gedung Serbaguna Lau', NULL),
('K31', 0, 0, 0, 9, 141, 498, 114, 0, 0, 0, '2 sekolah dan 1 puskesmas pembantu terendam', 'Balai Desa Sabbang', NULL),
('K32', 0, 0, 3, 34, 18, 70, 0, 3, 6, 1, 'Jaringan pipa air bersih terputus', 'SMP Negeri 2 Seko', NULL),
('K33', 0, 0, 5, 969, 757, 2669, 714, 40, 5, 0, '1 masjid dan 1 posyandu terendam', 'SD Inpres Masamba', NULL),
('K34', 0, 0, 2, 43, 30, 121, 0, 7, 6, 2, 'Jalan kabupaten tertutup material', 'Masjid Al-Ikhlas', NULL),
('K35', 0, 0, 0, 18, 79, 286, 69, 0, 0, 0, 'Jalan desa ±800 m tergenang', 'Gedung Serbaguna Suli', NULL),
('K36', 0, 0, 0, 9, 13, 53, 0, 2, 2, 0, 'Jalan kabupaten tertutup material', 'SMP Negeri 2 Bajo Barat', NULL),
('K37', 0, 0, 0, 6, 9, 33, 0, 3, 0, 1, '1 jembatan gantung rusak', 'SMP Negeri 2 Mengkendek', NULL),
('K38', 0, 0, 2, 30, 18, 65, 0, 8, 3, 2, 'Tiang listrik roboh, aliran listrik padam di 1 dusun', 'Balai Desa Bittuang', NULL),
('K39', 0, 0, 0, 0, 3, 10, 0, 1, 0, 0, NULL, NULL, NULL),
('K40', 0, 0, 0, 0, 4, 15, 0, 1, 2, 1, 'Jalan kabupaten tertutup material', NULL, NULL),
('K41', 0, 0, 0, 20, 82, 286, 75, 0, 0, 0, '1 pasar tradisional terendam', 'Balai Desa Watang Sawitto', NULL),
('K42', 0, 0, 1, 156, 158, 611, 136, 5, 0, 0, '1 pasar tradisional terendam', 'SMP Negeri 2 Duampanua', NULL),
('K43', 0, 0, 0, 0, 9, 32, 7, 0, 0, 0, NULL, NULL, NULL),
('K44', 0, 0, 0, 36, 126, 479, 114, 0, 0, 0, '1 masjid dan 1 posyandu terendam', 'Balai Desa Tanete Riattang', NULL),
('K45', 0, 0, 0, 148, 252, 919, 220, 5, 0, 0, '1 masjid dan 1 posyandu terendam', 'Balai Desa Cenrana', NULL),
('K46', 0, 0, 0, 1, 12, 46, 0, 5, 2, 1, 'Saluran irigasi tertimbun', 'Kantor Camat Sinjai Barat', NULL),
('K47', 0, 0, 0, 38, 111, 429, 86, 0, 0, 0, '1 masjid dan 1 posyandu terendam', 'Gedung Serbaguna Sinjai Utara', NULL),
('K48', 0, 0, 0, 0, 1, 3, 0, 1, 0, 0, NULL, NULL, NULL),
('K49', 0, 0, 0, 0, 3, 10, 0, 1, 0, 0, NULL, NULL, NULL),
('K50', 0, 0, 0, 0, 23, 93, 20, 0, 0, 0, NULL, NULL, NULL),
('K51', 0, 0, 0, 58, 144, 582, 126, 0, 0, 0, '2 sekolah dan 1 puskesmas pembantu terendam', 'Masjid Al-Ikhlas', NULL),
('K52', 0, 0, 0, 33, 103, 378, 81, 0, 0, 0, '2 sekolah dan 1 puskesmas pembantu terendam', 'SMP Negeri 2 Pangkajene', NULL),
('K53', 0, 0, 0, 0, 13, 52, 10, 0, 0, 0, NULL, NULL, NULL),
('K54', 0, 0, 0, 40, 106, 369, 87, 0, 0, 0, '1 masjid dan 1 posyandu terendam', 'Masjid Nurul Huda', NULL),
('K55', 0, 0, 0, 0, 22, 87, 19, 0, 0, 0, NULL, NULL, NULL);

INSERT INTO dampak_kejadian (kejadian_id, meninggal, hilang, luka, mengungsi_jiwa, terdampak_kk, terdampak_jiwa,
                             rumah_terendam, rumah_rusak_ringan, rumah_rusak_sedang, rumah_rusak_berat,
                             fasilitas_umum, posko_pengungsian, kebutuhan_mendesak, updated_by, updated_at)
SELECT k.id, d.meninggal, d.hilang, d.luka, d.mengungsi, d.kk, d.jiwa,
       d.terendam, d.ringan, d.sedang, d.berat, d.fasum, d.posko, d.kebutuhan, k.created_by, k.created_at
FROM seed_dampak d
JOIN seed_kejadian s ON s.ref = d.ref
JOIN kejadian k ON k.judul = s.judul AND k.is_simulasi = TRUE
WHERE (SELECT kejadian_baru FROM seed_status)
ON CONFLICT (kejadian_id) DO NOTHING;

-- 5b. penanganan (upaya yang dilakukan di lapangan, berurutan waktu)
CREATE TEMP TABLE seed_penanganan (
  ref VARCHAR(5), urut INTEGER, jenis VARCHAR(30), setelah INTERVAL, uraian TEXT, pelaksana VARCHAR(200)
) ON COMMIT DROP;

INSERT INTO seed_penanganan VALUES
('K01', 1, 'kaji_cepat', '76 minutes', 'TRC BPBD Kab. Gowa tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kelurahan Sungguminasa.', 'TRC BPBD Kab. Gowa'),
('K01', 2, 'evakuasi', '111 minutes', 'Evakuasi 116 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Gowa, Basarnas, TNI/Polri, Tagana'),
('K01', 3, 'pengungsian', '262 minutes', 'Posko pengungsian dibuka di SD Inpres Somba Opu. Tercatat 253 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Gowa, Dinas Sosial, Pemerintah Kecamatan Somba Opu'),
('K02', 1, 'kaji_cepat', '92 minutes', 'TRC BPBD Kab. Gowa tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Pallangga.', 'TRC BPBD Kab. Gowa'),
('K02', 2, 'evakuasi', '199 minutes', 'Evakuasi 18 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Gowa, Basarnas, TNI/Polri, Tagana'),
('K02', 3, 'pengungsian', '306 minutes', 'Posko pengungsian dibuka di Gedung Serbaguna Pallangga. Tercatat 37 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Gowa, Dinas Sosial, Pemerintah Kecamatan Pallangga'),
('K03', 1, 'kaji_cepat', '117 minutes', 'TRC BPBD Kab. Gowa melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Tinggimoncong.', 'TRC BPBD Kab. Gowa'),
('K03', 2, 'evakuasi', '144 minutes', '30 warga dari rumah di bawah lereng dievakuasi sementara ke Masjid Nurul Huda dan rumah kerabat.', 'BPBD Kab. Gowa, TNI/Polri, perangkat desa'),
('K03', 3, 'pengalihan_jalan', '158 minutes', 'Pemasangan rambu dan garis pembatas; arus kendaraan dialihkan dan pengendara diminta tidak melintas saat hujan.', 'Satlantas Polres, Dinas Perhubungan Kab. Gowa'),
('K03', 4, 'pembersihan', '536 minutes', 'Pengerahan 2 unit ekskavator untuk membersihkan material longsor sepanjang ±73 m.', 'Dinas PUPR Kab. Gowa, BPJN Sulawesi Selatan'),
('K03', 5, 'logistik', '683 minutes', 'Pengiriman 143 paket makanan siap saji dan air bersih untuk warga di wilayah yang aksesnya terputus.', 'Dinas Sosial Kab. Gowa, Tagana'),
('K03', 6, 'koordinasi', '807 minutes', 'Koordinasi dengan pemerintah desa untuk pemantauan lereng; warga diminta melapor bila muncul retakan baru atau rembesan air.', 'BPBD Kab. Gowa, pemerintah desa'),
('K04', 1, 'kaji_cepat', '64 minutes', 'TRC BPBD Kota Makassar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kelurahan Antang.', 'TRC BPBD Kota Makassar'),
('K04', 2, 'evakuasi', '200 minutes', 'Evakuasi 95 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kota Makassar, Basarnas, TNI/Polri, Tagana'),
('K04', 3, 'pengungsian', '263 minutes', 'Posko pengungsian dibuka di Kantor Camat Manggala. Tercatat 166 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kota Makassar, Dinas Sosial, Pemerintah Kecamatan Manggala'),
('K04', 4, 'logistik', '559 minutes', 'Distribusi 230 paket sembako, 289 lembar selimut, 25 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kota Makassar, BPBD Provinsi Sulawesi Selatan'),
('K04', 5, 'koordinasi', '767 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kota Makassar, Dandim, Polres, Dinas PUPR'),
('K05', 1, 'kaji_cepat', '66 minutes', 'TRC BPBD Kota Makassar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kelurahan Sudiang.', 'TRC BPBD Kota Makassar'),
('K05', 2, 'evakuasi', '205 minutes', 'Evakuasi 8 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kota Makassar, Basarnas, TNI/Polri, Tagana'),
('K05', 3, 'pengungsian', '244 minutes', 'Posko pengungsian dibuka di Masjid Nurul Huda. Tercatat 23 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kota Makassar, Dinas Sosial, Pemerintah Kecamatan Biringkanaya'),
('K05', 4, 'logistik', '980 minutes', 'Distribusi 31 paket sembako, 132 lembar selimut, 43 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kota Makassar, BPBD Provinsi Sulawesi Selatan'),
('K06', 1, 'kaji_cepat', '60 minutes', 'TRC BPBD Kota Makassar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Tamalanrea.', 'TRC BPBD Kota Makassar'),
('K07', 1, 'kaji_cepat', '81 minutes', 'TRC BPBD Kab. Maros tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Turikale.', 'TRC BPBD Kab. Maros'),
('K07', 2, 'evakuasi', '118 minutes', 'Evakuasi 8 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Maros, Basarnas, TNI/Polri, Tagana'),
('K07', 3, 'pengungsian', '321 minutes', 'Posko pengungsian dibuka di Balai Desa Turikale. Tercatat 19 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Maros, Dinas Sosial, Pemerintah Kecamatan Turikale'),
('K07', 4, 'logistik', '789 minutes', 'Distribusi 28 paket sembako, 122 lembar selimut, 57 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Maros, BPBD Provinsi Sulawesi Selatan'),
('K08', 1, 'kaji_cepat', '72 minutes', 'TRC BPBD Kab. Maros tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Mandai.', 'TRC BPBD Kab. Maros'),
('K08', 2, 'evakuasi', '170 minutes', 'Evakuasi 16 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Maros, Basarnas, TNI/Polri, Tagana'),
('K08', 3, 'pengungsian', '241 minutes', 'Posko pengungsian dibuka di Balai Desa Mandai. Tercatat 33 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Maros, Dinas Sosial, Pemerintah Kecamatan Mandai'),
('K08', 4, 'logistik', '785 minutes', 'Distribusi 70 paket sembako, 118 lembar selimut, 52 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Maros, BPBD Provinsi Sulawesi Selatan'),
('K09', 1, 'kaji_cepat', '78 minutes', 'TRC BPBD Kab. Luwu Utara tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Masamba.', 'TRC BPBD Kab. Luwu Utara'),
('K09', 2, 'evakuasi', '191 minutes', 'Evakuasi 442 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Luwu Utara, Basarnas, TNI/Polri, Tagana'),
('K09', 3, 'pengungsian', '306 minutes', 'Posko pengungsian dibuka di SD Inpres Masamba. Tercatat 1057 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Luwu Utara, Dinas Sosial, Pemerintah Kecamatan Masamba'),
('K10', 1, 'kaji_cepat', '106 minutes', 'TRC BPBD Kab. Luwu Utara melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Rongkong.', 'TRC BPBD Kab. Luwu Utara'),
('K10', 2, 'evakuasi', '131 minutes', '28 warga dari rumah di bawah lereng dievakuasi sementara ke Masjid Al-Ikhlas dan rumah kerabat.', 'BPBD Kab. Luwu Utara, TNI/Polri, perangkat desa'),
('K10', 3, 'pengalihan_jalan', '160 minutes', 'Pemasangan rambu dan garis pembatas; arus kendaraan dialihkan dan pengendara diminta tidak melintas saat hujan.', 'Satlantas Polres, Dinas Perhubungan Kab. Luwu Utara'),
('K10', 4, 'pembersihan', '680 minutes', 'Pengerahan 3 unit ekskavator untuk membersihkan material longsor sepanjang ±66 m.', 'Dinas PUPR Kab. Luwu Utara, BPJN Sulawesi Selatan'),
('K10', 5, 'logistik', '712 minutes', 'Pengiriman 101 paket makanan siap saji dan air bersih untuk warga di wilayah yang aksesnya terputus.', 'Dinas Sosial Kab. Luwu Utara, Tagana'),
('K10', 6, 'koordinasi', '885 minutes', 'Koordinasi dengan pemerintah desa untuk pemantauan lereng; warga diminta melapor bila muncul retakan baru atau rembesan air.', 'BPBD Kab. Luwu Utara, pemerintah desa'),
('K11', 1, 'kaji_cepat', '54 minutes', 'TRC BPBD Kab. Luwu Utara melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Baebunta.', 'TRC BPBD Kab. Luwu Utara'),
('K11', 2, 'evakuasi', '299 minutes', '2 warga dari rumah di bawah lereng dievakuasi sementara ke Kantor Camat Baebunta dan rumah kerabat.', 'BPBD Kab. Luwu Utara, TNI/Polri, perangkat desa'),
('K11', 3, 'pembersihan', '340 minutes', 'Pengerahan 1 unit ekskavator untuk membersihkan material longsor sepanjang ±17 m.', 'Dinas PUPR Kab. Luwu Utara'),
('K12', 1, 'kaji_cepat', '93 minutes', 'TRC BPBD Kab. Tana Toraja melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Makale.', 'TRC BPBD Kab. Tana Toraja'),
('K12', 2, 'pengalihan_jalan', '125 minutes', 'Pemasangan rambu dan garis pembatas; arus kendaraan dialihkan dan pengendara diminta tidak melintas saat hujan.', 'Satlantas Polres, Dinas Perhubungan Kab. Tana Toraja'),
('K12', 3, 'evakuasi', '159 minutes', '24 warga dari rumah di bawah lereng dievakuasi sementara ke Masjid Nurul Huda dan rumah kerabat.', 'BPBD Kab. Tana Toraja, TNI/Polri, perangkat desa'),
('K12', 4, 'pembersihan', '335 minutes', 'Pengerahan 1 unit ekskavator untuk membersihkan material longsor sepanjang ±73 m.', 'Dinas PUPR Kab. Tana Toraja, BPJN Sulawesi Selatan'),
('K12', 5, 'logistik', '706 minutes', 'Pengiriman 49 paket makanan siap saji dan air bersih untuk warga di wilayah yang aksesnya terputus.', 'Dinas Sosial Kab. Tana Toraja, Tagana'),
('K12', 6, 'koordinasi', '881 minutes', 'Koordinasi dengan pemerintah desa untuk pemantauan lereng; warga diminta melapor bila muncul retakan baru atau rembesan air.', 'BPBD Kab. Tana Toraja, pemerintah desa'),
('K13', 1, 'kaji_cepat', '49 minutes', 'TRC BPBD Kab. Toraja Utara melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Rantepao.', 'TRC BPBD Kab. Toraja Utara'),
('K13', 2, 'pengalihan_jalan', '202 minutes', 'Pemasangan rambu dan garis pembatas; arus kendaraan dialihkan dan pengendara diminta tidak melintas saat hujan.', 'Satlantas Polres, Dinas Perhubungan Kab. Toraja Utara'),
('K13', 3, 'evakuasi', '230 minutes', '9 warga dari rumah di bawah lereng dievakuasi sementara ke Masjid Nurul Huda dan rumah kerabat.', 'BPBD Kab. Toraja Utara, TNI/Polri, perangkat desa'),
('K13', 4, 'pembersihan', '478 minutes', 'Pengerahan 2 unit ekskavator untuk membersihkan material longsor sepanjang ±60 m.', 'Dinas PUPR Kab. Toraja Utara'),
('K14', 1, 'kaji_cepat', '87 minutes', 'TRC BPBD Kab. Enrekang melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Baraka.', 'TRC BPBD Kab. Enrekang'),
('K14', 2, 'pengalihan_jalan', '97 minutes', 'Pemasangan rambu dan garis pembatas; arus kendaraan dialihkan dan pengendara diminta tidak melintas saat hujan.', 'Satlantas Polres, Dinas Perhubungan Kab. Enrekang'),
('K14', 3, 'evakuasi', '245 minutes', '19 warga dari rumah di bawah lereng dievakuasi sementara ke SMP Negeri 2 Baraka dan rumah kerabat.', 'BPBD Kab. Enrekang, TNI/Polri, perangkat desa'),
('K14', 4, 'pembersihan', '533 minutes', 'Pengerahan 3 unit ekskavator untuk membersihkan material longsor sepanjang ±52 m.', 'Dinas PUPR Kab. Enrekang, BPJN Sulawesi Selatan'),
('K14', 5, 'logistik', '1244 minutes', 'Pengiriman 145 paket makanan siap saji dan air bersih untuk warga di wilayah yang aksesnya terputus.', 'Dinas Sosial Kab. Enrekang, Tagana'),
('K14', 6, 'koordinasi', '1779 minutes', 'Koordinasi dengan pemerintah desa untuk pemantauan lereng; warga diminta melapor bila muncul retakan baru atau rembesan air.', 'BPBD Kab. Enrekang, pemerintah desa'),
('K15', 1, 'kaji_cepat', '55 minutes', 'TRC BPBD Kab. Wajo tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Tempe.', 'TRC BPBD Kab. Wajo'),
('K15', 2, 'evakuasi', '207 minutes', 'Evakuasi 102 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Wajo, Basarnas, TNI/Polri, Tagana'),
('K15', 3, 'pengungsian', '278 minutes', 'Posko pengungsian dibuka di Masjid Al-Ikhlas. Tercatat 179 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Wajo, Dinas Sosial, Pemerintah Kecamatan Tempe'),
('K15', 4, 'logistik', '781 minutes', 'Distribusi 165 paket sembako, 62 lembar selimut, 51 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Wajo, BPBD Provinsi Sulawesi Selatan'),
('K15', 5, 'kesehatan', '1269 minutes', 'Pos kesehatan dibuka di lokasi pengungsian. 111 warga diperiksa; keluhan terbanyak ISPA, gatal-gatal, dan diare.', 'Dinas Kesehatan Kab. Wajo, Puskesmas Tempe'),
('K15', 6, 'koordinasi', '1553 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kab. Wajo, Dandim, Polres, Dinas PUPR'),
('K16', 1, 'kaji_cepat', '50 minutes', 'TRC BPBD Kab. Wajo tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Sabbangparu.', 'TRC BPBD Kab. Wajo'),
('K16', 2, 'evakuasi', '127 minutes', 'Evakuasi 8 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Wajo, Basarnas, TNI/Polri, Tagana'),
('K16', 3, 'pengungsian', '301 minutes', 'Posko pengungsian dibuka di Kantor Camat Sabbangparu. Tercatat 8 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Wajo, Dinas Sosial, Pemerintah Kecamatan Sabbangparu'),
('K16', 4, 'logistik', '978 minutes', 'Distribusi 30 paket sembako, 152 lembar selimut, 37 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Wajo, BPBD Provinsi Sulawesi Selatan'),
('K17', 1, 'kaji_cepat', '55 minutes', 'TRC BPBD Kab. Sidenreng Rappang tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Panca Lautang.', 'TRC BPBD Kab. Sidenreng Rappang'),
('K17', 2, 'evakuasi', '111 minutes', 'Evakuasi 13 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Sidenreng Rappang, Basarnas, TNI/Polri, Tagana'),
('K17', 3, 'pengungsian', '300 minutes', 'Posko pengungsian dibuka di SMP Negeri 2 Panca Lautang. Tercatat 32 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Sidenreng Rappang, Dinas Sosial, Pemerintah Kecamatan Panca Lautang'),
('K17', 4, 'logistik', '575 minutes', 'Distribusi 35 paket sembako, 252 lembar selimut, 20 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Sidenreng Rappang, BPBD Provinsi Sulawesi Selatan'),
('K18', 1, 'kaji_cepat', '67 minutes', 'TRC BPBD Kab. Luwu Timur tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Burau.', 'TRC BPBD Kab. Luwu Timur'),
('K18', 2, 'evakuasi', '160 minutes', 'Evakuasi 8 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Luwu Timur, Basarnas, TNI/Polri, Tagana'),
('K18', 3, 'pengungsian', '321 minutes', 'Posko pengungsian dibuka di SMP Negeri 2 Burau. Tercatat 3 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Luwu Timur, Dinas Sosial, Pemerintah Kecamatan Burau'),
('K18', 4, 'logistik', '951 minutes', 'Distribusi 20 paket sembako, 180 lembar selimut, 45 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Luwu Timur, BPBD Provinsi Sulawesi Selatan'),
('K19', 1, 'kaji_cepat', '53 minutes', 'TRC BPBD Kota Palopo melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Mungkajang.', 'TRC BPBD Kota Palopo'),
('K19', 2, 'pengalihan_jalan', '129 minutes', 'Pemasangan rambu dan garis pembatas; arus kendaraan dialihkan dan pengendara diminta tidak melintas saat hujan.', 'Satlantas Polres, Dinas Perhubungan Kota Palopo'),
('K19', 3, 'evakuasi', '223 minutes', '6 warga dari rumah di bawah lereng dievakuasi sementara ke SD Inpres Mungkajang dan rumah kerabat.', 'BPBD Kota Palopo, TNI/Polri, perangkat desa'),
('K19', 4, 'pembersihan', '477 minutes', 'Pengerahan 1 unit ekskavator untuk membersihkan material longsor sepanjang ±20 m.', 'Dinas PUPR Kota Palopo'),
('K20', 1, 'kaji_cepat', '44 minutes', 'TRC BPBD Kab. Gowa tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Bontonompo.', 'TRC BPBD Kab. Gowa'),
('K20', 2, 'evakuasi', '166 minutes', 'Evakuasi 8 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Gowa, Basarnas, TNI/Polri, Tagana'),
('K20', 3, 'pengungsian', '354 minutes', 'Posko pengungsian dibuka di SD Inpres Bontonompo. Tercatat 1 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Gowa, Dinas Sosial, Pemerintah Kecamatan Bontonompo'),
('K20', 4, 'logistik', '525 minutes', 'Distribusi 67 paket sembako, 92 lembar selimut, 23 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Gowa, BPBD Provinsi Sulawesi Selatan'),
('K20', 5, 'pembersihan', '7547 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Bontonompo.', 'BPBD Kab. Gowa, Dinas Lingkungan Hidup, warga dan relawan'),
('K21', 1, 'kaji_cepat', '73 minutes', 'TRC BPBD Kab. Gowa melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Bungaya.', 'TRC BPBD Kab. Gowa'),
('K21', 2, 'perbaikan_darurat', '11716 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Gowa'),
('K22', 1, 'kaji_cepat', '69 minutes', 'TRC BPBD Kab. Gowa melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Parangloe.', 'TRC BPBD Kab. Gowa'),
('K22', 2, 'evakuasi', '266 minutes', '15 warga dari rumah di bawah lereng dievakuasi sementara ke Gedung Serbaguna Parangloe dan rumah kerabat.', 'BPBD Kab. Gowa, TNI/Polri, perangkat desa'),
('K22', 3, 'pembersihan', '533 minutes', 'Pengerahan 3 unit ekskavator untuk membersihkan material longsor sepanjang ±26 m.', 'Dinas PUPR Kab. Gowa'),
('K22', 4, 'perbaikan_darurat', '9734 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Gowa'),
('K23', 1, 'kaji_cepat', '70 minutes', 'TRC BPBD Kab. Gowa tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Somba Opu.', 'TRC BPBD Kab. Gowa'),
('K23', 2, 'pembersihan', '7974 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Somba Opu.', 'BPBD Kab. Gowa, Dinas Lingkungan Hidup, warga dan relawan'),
('K24', 1, 'kaji_cepat', '65 minutes', 'TRC BPBD Kab. Gowa tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Bajeng.', 'TRC BPBD Kab. Gowa'),
('K24', 2, 'evakuasi', '147 minutes', 'Evakuasi 8 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Gowa, Basarnas, TNI/Polri, Tagana'),
('K24', 3, 'pengungsian', '305 minutes', 'Posko pengungsian dibuka di Gedung Serbaguna Bajeng. Tercatat 13 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Gowa, Dinas Sosial, Pemerintah Kecamatan Bajeng'),
('K24', 4, 'logistik', '914 minutes', 'Distribusi 99 paket sembako, 227 lembar selimut, 18 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Gowa, BPBD Provinsi Sulawesi Selatan'),
('K24', 5, 'pembersihan', '8206 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Bajeng.', 'BPBD Kab. Gowa, Dinas Lingkungan Hidup, warga dan relawan'),
('K25', 1, 'kaji_cepat', '74 minutes', 'TRC BPBD Kota Makassar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Tamalate.', 'TRC BPBD Kota Makassar'),
('K25', 2, 'evakuasi', '116 minutes', 'Evakuasi 22 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kota Makassar, Basarnas, TNI/Polri, Tagana'),
('K25', 3, 'pengungsian', '349 minutes', 'Posko pengungsian dibuka di Masjid Nurul Huda. Tercatat 39 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kota Makassar, Dinas Sosial, Pemerintah Kecamatan Tamalate'),
('K25', 4, 'logistik', '652 minutes', 'Distribusi 105 paket sembako, 262 lembar selimut, 54 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kota Makassar, BPBD Provinsi Sulawesi Selatan'),
('K25', 5, 'pembersihan', '6820 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Tamalate.', 'BPBD Kota Makassar, Dinas Lingkungan Hidup, warga dan relawan'),
('K26', 1, 'kaji_cepat', '49 minutes', 'TRC BPBD Kota Makassar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Panakkukang.', 'TRC BPBD Kota Makassar'),
('K26', 2, 'pembersihan', '2074 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Panakkukang.', 'BPBD Kota Makassar, Dinas Lingkungan Hidup, warga dan relawan'),
('K27', 1, 'kaji_cepat', '58 minutes', 'TRC BPBD Kota Makassar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Manggala.', 'TRC BPBD Kota Makassar'),
('K27', 2, 'evakuasi', '177 minutes', 'Evakuasi 684 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kota Makassar, Basarnas, TNI/Polri, Tagana'),
('K27', 3, 'pengungsian', '279 minutes', 'Posko pengungsian dibuka di Masjid Al-Ikhlas. Tercatat 1709 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kota Makassar, Dinas Sosial, Pemerintah Kecamatan Manggala'),
('K27', 4, 'koordinasi', '745 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kota Makassar, Dandim, Polres, Dinas PUPR'),
('K27', 5, 'logistik', '1027 minutes', 'Distribusi 536 paket sembako, 199 lembar selimut, 50 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kota Makassar, BPBD Provinsi Sulawesi Selatan'),
('K27', 6, 'kesehatan', '1583 minutes', 'Pos kesehatan dibuka di lokasi pengungsian. 61 warga diperiksa; keluhan terbanyak ISPA, gatal-gatal, dan diare.', 'Dinas Kesehatan Kota Makassar, Puskesmas Manggala'),
('K27', 7, 'pembersihan', '8386 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Manggala.', 'BPBD Kota Makassar, Dinas Lingkungan Hidup, warga dan relawan'),
('K28', 1, 'kaji_cepat', '55 minutes', 'TRC BPBD Kota Makassar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Biringkanaya.', 'TRC BPBD Kota Makassar'),
('K28', 2, 'evakuasi', '186 minutes', 'Evakuasi 113 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kota Makassar, Basarnas, TNI/Polri, Tagana'),
('K28', 3, 'pengungsian', '301 minutes', 'Posko pengungsian dibuka di Kantor Camat Biringkanaya. Tercatat 199 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kota Makassar, Dinas Sosial, Pemerintah Kecamatan Biringkanaya'),
('K28', 4, 'logistik', '504 minutes', 'Distribusi 180 paket sembako, 282 lembar selimut, 13 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kota Makassar, BPBD Provinsi Sulawesi Selatan'),
('K28', 5, 'kesehatan', '1372 minutes', 'Pos kesehatan dibuka di lokasi pengungsian. 71 warga diperiksa; keluhan terbanyak ISPA, gatal-gatal, dan diare.', 'Dinas Kesehatan Kota Makassar, Puskesmas Biringkanaya'),
('K28', 6, 'koordinasi', '1397 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kota Makassar, Dandim, Polres, Dinas PUPR'),
('K28', 7, 'pembersihan', '5355 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Biringkanaya.', 'BPBD Kota Makassar, Dinas Lingkungan Hidup, warga dan relawan'),
('K29', 1, 'kaji_cepat', '59 minutes', 'TRC BPBD Kab. Maros tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Bantimurung.', 'TRC BPBD Kab. Maros'),
('K29', 2, 'evakuasi', '182 minutes', 'Evakuasi 17 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Maros, Basarnas, TNI/Polri, Tagana'),
('K29', 3, 'pengungsian', '260 minutes', 'Posko pengungsian dibuka di Balai Desa Bantimurung. Tercatat 29 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Maros, Dinas Sosial, Pemerintah Kecamatan Bantimurung'),
('K29', 4, 'logistik', '1069 minutes', 'Distribusi 60 paket sembako, 268 lembar selimut, 45 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Maros, BPBD Provinsi Sulawesi Selatan'),
('K29', 5, 'pembersihan', '7130 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Bantimurung.', 'BPBD Kab. Maros, Dinas Lingkungan Hidup, warga dan relawan'),
('K30', 1, 'kaji_cepat', '84 minutes', 'TRC BPBD Kab. Maros tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Lau.', 'TRC BPBD Kab. Maros'),
('K30', 2, 'evakuasi', '116 minutes', 'Evakuasi 204 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Maros, Basarnas, TNI/Polri, Tagana'),
('K30', 3, 'pengungsian', '225 minutes', 'Posko pengungsian dibuka di Gedung Serbaguna Lau. Tercatat 486 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Maros, Dinas Sosial, Pemerintah Kecamatan Lau'),
('K30', 4, 'logistik', '701 minutes', 'Distribusi 305 paket sembako, 100 lembar selimut, 42 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Maros, BPBD Provinsi Sulawesi Selatan'),
('K30', 5, 'kesehatan', '930 minutes', 'Pos kesehatan dibuka di lokasi pengungsian. 111 warga diperiksa; keluhan terbanyak ISPA, gatal-gatal, dan diare.', 'Dinas Kesehatan Kab. Maros, Puskesmas Lau'),
('K30', 6, 'koordinasi', '1059 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kab. Maros, Dandim, Polres, Dinas PUPR'),
('K30', 7, 'pembersihan', '2905 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Lau.', 'BPBD Kab. Maros, Dinas Lingkungan Hidup, warga dan relawan'),
('K31', 1, 'kaji_cepat', '58 minutes', 'TRC BPBD Kab. Luwu Utara tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Sabbang.', 'TRC BPBD Kab. Luwu Utara'),
('K31', 2, 'evakuasi', '111 minutes', 'Evakuasi 8 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Luwu Utara, Basarnas, TNI/Polri, Tagana'),
('K31', 3, 'pengungsian', '212 minutes', 'Posko pengungsian dibuka di Balai Desa Sabbang. Tercatat 9 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Luwu Utara, Dinas Sosial, Pemerintah Kecamatan Sabbang'),
('K31', 4, 'logistik', '922 minutes', 'Distribusi 108 paket sembako, 143 lembar selimut, 57 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Luwu Utara, BPBD Provinsi Sulawesi Selatan'),
('K31', 5, 'pembersihan', '3386 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Sabbang.', 'BPBD Kab. Luwu Utara, Dinas Lingkungan Hidup, warga dan relawan'),
('K32', 1, 'kaji_cepat', '68 minutes', 'TRC BPBD Kab. Luwu Utara melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Seko.', 'TRC BPBD Kab. Luwu Utara'),
('K32', 2, 'evakuasi', '296 minutes', '34 warga dari rumah di bawah lereng dievakuasi sementara ke SMP Negeri 2 Seko dan rumah kerabat.', 'BPBD Kab. Luwu Utara, TNI/Polri, perangkat desa'),
('K32', 3, 'logistik', '751 minutes', 'Pengiriman 34 paket makanan siap saji dan air bersih untuk warga di wilayah yang aksesnya terputus.', 'Dinas Sosial Kab. Luwu Utara, Tagana'),
('K32', 4, 'pembersihan', '802 minutes', 'Pengerahan 2 unit ekskavator untuk membersihkan material longsor sepanjang ±45 m.', 'Dinas PUPR Kab. Luwu Utara, BPJN Sulawesi Selatan'),
('K32', 5, 'koordinasi', '1555 minutes', 'Koordinasi dengan pemerintah desa untuk pemantauan lereng; warga diminta melapor bila muncul retakan baru atau rembesan air.', 'BPBD Kab. Luwu Utara, pemerintah desa'),
('K32', 6, 'perbaikan_darurat', '16266 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Luwu Utara'),
('K33', 1, 'kaji_cepat', '93 minutes', 'TRC BPBD Kab. Luwu Utara tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Masamba.', 'TRC BPBD Kab. Luwu Utara'),
('K33', 2, 'evakuasi', '138 minutes', 'Evakuasi 426 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Luwu Utara, Basarnas, TNI/Polri, Tagana'),
('K33', 3, 'pengungsian', '340 minutes', 'Posko pengungsian dibuka di SD Inpres Masamba. Tercatat 969 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Luwu Utara, Dinas Sosial, Pemerintah Kecamatan Masamba'),
('K33', 4, 'logistik', '742 minutes', 'Distribusi 389 paket sembako, 82 lembar selimut, 56 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Luwu Utara, BPBD Provinsi Sulawesi Selatan'),
('K33', 5, 'koordinasi', '1046 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kab. Luwu Utara, Dandim, Polres, Dinas PUPR'),
('K33', 6, 'kesehatan', '1062 minutes', 'Pos kesehatan dibuka di lokasi pengungsian. 80 warga diperiksa; keluhan terbanyak ISPA, gatal-gatal, dan diare.', 'Dinas Kesehatan Kab. Luwu Utara, Puskesmas Masamba'),
('K33', 7, 'pembersihan', '13922 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Masamba.', 'BPBD Kab. Luwu Utara, Dinas Lingkungan Hidup, warga dan relawan'),
('K34', 1, 'kaji_cepat', '94 minutes', 'TRC BPBD Kab. Luwu melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Latimojong.', 'TRC BPBD Kab. Luwu'),
('K34', 2, 'evakuasi', '218 minutes', '43 warga dari rumah di bawah lereng dievakuasi sementara ke Masjid Al-Ikhlas dan rumah kerabat.', 'BPBD Kab. Luwu, TNI/Polri, perangkat desa'),
('K34', 3, 'pembersihan', '771 minutes', 'Pengerahan 1 unit ekskavator untuk membersihkan material longsor sepanjang ±45 m.', 'Dinas PUPR Kab. Luwu, BPJN Sulawesi Selatan'),
('K34', 4, 'koordinasi', '1009 minutes', 'Koordinasi dengan pemerintah desa untuk pemantauan lereng; warga diminta melapor bila muncul retakan baru atau rembesan air.', 'BPBD Kab. Luwu, pemerintah desa'),
('K34', 5, 'logistik', '1173 minutes', 'Pengiriman 90 paket makanan siap saji dan air bersih untuk warga di wilayah yang aksesnya terputus.', 'Dinas Sosial Kab. Luwu, Tagana'),
('K34', 6, 'perbaikan_darurat', '18682 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Luwu'),
('K35', 1, 'kaji_cepat', '54 minutes', 'TRC BPBD Kab. Luwu tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Suli.', 'TRC BPBD Kab. Luwu'),
('K35', 2, 'evakuasi', '197 minutes', 'Evakuasi 9 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Luwu, Basarnas, TNI/Polri, Tagana'),
('K35', 3, 'pengungsian', '227 minutes', 'Posko pengungsian dibuka di Gedung Serbaguna Suli. Tercatat 18 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Luwu, Dinas Sosial, Pemerintah Kecamatan Suli'),
('K35', 4, 'logistik', '791 minutes', 'Distribusi 71 paket sembako, 161 lembar selimut, 33 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Luwu, BPBD Provinsi Sulawesi Selatan'),
('K35', 5, 'pembersihan', '7733 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Suli.', 'BPBD Kab. Luwu, Dinas Lingkungan Hidup, warga dan relawan'),
('K36', 1, 'kaji_cepat', '118 minutes', 'TRC BPBD Kab. Luwu melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Bajo Barat.', 'TRC BPBD Kab. Luwu'),
('K36', 2, 'evakuasi', '234 minutes', '9 warga dari rumah di bawah lereng dievakuasi sementara ke SMP Negeri 2 Bajo Barat dan rumah kerabat.', 'BPBD Kab. Luwu, TNI/Polri, perangkat desa'),
('K36', 3, 'pembersihan', '635 minutes', 'Pengerahan 1 unit ekskavator untuk membersihkan material longsor sepanjang ±80 m.', 'Dinas PUPR Kab. Luwu'),
('K36', 4, 'perbaikan_darurat', '16663 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Luwu'),
('K37', 1, 'kaji_cepat', '78 minutes', 'TRC BPBD Kab. Tana Toraja melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Mengkendek.', 'TRC BPBD Kab. Tana Toraja'),
('K37', 2, 'evakuasi', '125 minutes', '6 warga dari rumah di bawah lereng dievakuasi sementara ke SMP Negeri 2 Mengkendek dan rumah kerabat.', 'BPBD Kab. Tana Toraja, TNI/Polri, perangkat desa'),
('K37', 3, 'pembersihan', '337 minutes', 'Pengerahan 3 unit ekskavator untuk membersihkan material longsor sepanjang ±78 m.', 'Dinas PUPR Kab. Tana Toraja'),
('K37', 4, 'perbaikan_darurat', '17535 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Tana Toraja'),
('K38', 1, 'kaji_cepat', '89 minutes', 'TRC BPBD Kab. Tana Toraja melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Bittuang.', 'TRC BPBD Kab. Tana Toraja'),
('K38', 2, 'evakuasi', '239 minutes', '30 warga dari rumah di bawah lereng dievakuasi sementara ke Balai Desa Bittuang dan rumah kerabat.', 'BPBD Kab. Tana Toraja, TNI/Polri, perangkat desa'),
('K38', 3, 'pembersihan', '413 minutes', 'Pengerahan 2 unit ekskavator untuk membersihkan material longsor sepanjang ±52 m.', 'Dinas PUPR Kab. Tana Toraja, BPJN Sulawesi Selatan'),
('K38', 4, 'logistik', '868 minutes', 'Pengiriman 35 paket makanan siap saji dan air bersih untuk warga di wilayah yang aksesnya terputus.', 'Dinas Sosial Kab. Tana Toraja, Tagana'),
('K38', 5, 'koordinasi', '1153 minutes', 'Koordinasi dengan pemerintah desa untuk pemantauan lereng; warga diminta melapor bila muncul retakan baru atau rembesan air.', 'BPBD Kab. Tana Toraja, pemerintah desa'),
('K38', 6, 'perbaikan_darurat', '10032 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Tana Toraja'),
('K39', 1, 'kaji_cepat', '70 minutes', 'TRC BPBD Kab. Toraja Utara melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Sesean.', 'TRC BPBD Kab. Toraja Utara'),
('K39', 2, 'perbaikan_darurat', '10413 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Toraja Utara'),
('K40', 1, 'kaji_cepat', '79 minutes', 'TRC BPBD Kab. Enrekang melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Enrekang.', 'TRC BPBD Kab. Enrekang'),
('K40', 2, 'pembersihan', '799 minutes', 'Pengerahan 3 unit ekskavator untuk membersihkan material longsor sepanjang ±36 m.', 'Dinas PUPR Kab. Enrekang'),
('K40', 3, 'perbaikan_darurat', '5633 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Enrekang'),
('K41', 1, 'kaji_cepat', '67 minutes', 'TRC BPBD Kab. Pinrang tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Watang Sawitto.', 'TRC BPBD Kab. Pinrang'),
('K41', 2, 'evakuasi', '144 minutes', 'Evakuasi 9 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Pinrang, Basarnas, TNI/Polri, Tagana'),
('K41', 3, 'pengungsian', '261 minutes', 'Posko pengungsian dibuka di Balai Desa Watang Sawitto. Tercatat 20 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Pinrang, Dinas Sosial, Pemerintah Kecamatan Watang Sawitto'),
('K41', 4, 'logistik', '859 minutes', 'Distribusi 56 paket sembako, 142 lembar selimut, 44 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Pinrang, BPBD Provinsi Sulawesi Selatan'),
('K41', 5, 'pembersihan', '9988 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Watang Sawitto.', 'BPBD Kab. Pinrang, Dinas Lingkungan Hidup, warga dan relawan'),
('K42', 1, 'kaji_cepat', '55 minutes', 'TRC BPBD Kab. Pinrang tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Duampanua.', 'TRC BPBD Kab. Pinrang'),
('K42', 2, 'evakuasi', '209 minutes', 'Evakuasi 66 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Pinrang, Basarnas, TNI/Polri, Tagana'),
('K42', 3, 'pengungsian', '271 minutes', 'Posko pengungsian dibuka di SMP Negeri 2 Duampanua. Tercatat 156 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Pinrang, Dinas Sosial, Pemerintah Kecamatan Duampanua'),
('K42', 4, 'koordinasi', '699 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kab. Pinrang, Dandim, Polres, Dinas PUPR'),
('K42', 5, 'logistik', '1123 minutes', 'Distribusi 120 paket sembako, 50 lembar selimut, 60 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Pinrang, BPBD Provinsi Sulawesi Selatan'),
('K42', 6, 'kesehatan', '1761 minutes', 'Pos kesehatan dibuka di lokasi pengungsian. 82 warga diperiksa; keluhan terbanyak ISPA, gatal-gatal, dan diare.', 'Dinas Kesehatan Kab. Pinrang, Puskesmas Duampanua'),
('K42', 7, 'pembersihan', '13266 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Duampanua.', 'BPBD Kab. Pinrang, Dinas Lingkungan Hidup, warga dan relawan'),
('K43', 1, 'kaji_cepat', '66 minutes', 'TRC BPBD Kota Parepare tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Bacukiki.', 'TRC BPBD Kota Parepare'),
('K43', 2, 'pembersihan', '7312 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Bacukiki.', 'BPBD Kota Parepare, Dinas Lingkungan Hidup, warga dan relawan'),
('K44', 1, 'kaji_cepat', '51 minutes', 'TRC BPBD Kab. Bone tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Tanete Riattang.', 'TRC BPBD Kab. Bone'),
('K44', 2, 'evakuasi', '192 minutes', 'Evakuasi 15 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Bone, Basarnas, TNI/Polri, Tagana'),
('K44', 3, 'pengungsian', '301 minutes', 'Posko pengungsian dibuka di Balai Desa Tanete Riattang. Tercatat 36 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Bone, Dinas Sosial, Pemerintah Kecamatan Tanete Riattang'),
('K44', 4, 'logistik', '917 minutes', 'Distribusi 69 paket sembako, 221 lembar selimut, 51 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Bone, BPBD Provinsi Sulawesi Selatan'),
('K44', 5, 'pembersihan', '2974 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Tanete Riattang.', 'BPBD Kab. Bone, Dinas Lingkungan Hidup, warga dan relawan'),
('K45', 1, 'kaji_cepat', '77 minutes', 'TRC BPBD Kab. Bone tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Cenrana.', 'TRC BPBD Kab. Bone'),
('K45', 2, 'evakuasi', '184 minutes', 'Evakuasi 80 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Bone, Basarnas, TNI/Polri, Tagana'),
('K45', 3, 'pengungsian', '249 minutes', 'Posko pengungsian dibuka di Balai Desa Cenrana. Tercatat 148 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Bone, Dinas Sosial, Pemerintah Kecamatan Cenrana'),
('K45', 4, 'logistik', '526 minutes', 'Distribusi 185 paket sembako, 255 lembar selimut, 48 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Bone, BPBD Provinsi Sulawesi Selatan'),
('K45', 5, 'koordinasi', '1290 minutes', 'Rapat koordinasi tanggap darurat: pembagian sektor evakuasi, logistik, dan kesehatan; pemantauan debit sungai setiap 3 jam.', 'BPBD Kab. Bone, Dandim, Polres, Dinas PUPR'),
('K45', 6, 'kesehatan', '1648 minutes', 'Pos kesehatan dibuka di lokasi pengungsian. 156 warga diperiksa; keluhan terbanyak ISPA, gatal-gatal, dan diare.', 'Dinas Kesehatan Kab. Bone, Puskesmas Cenrana'),
('K45', 7, 'pembersihan', '3378 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Cenrana.', 'BPBD Kab. Bone, Dinas Lingkungan Hidup, warga dan relawan'),
('K46', 1, 'kaji_cepat', '117 minutes', 'TRC BPBD Kab. Sinjai melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Sinjai Barat.', 'TRC BPBD Kab. Sinjai'),
('K46', 2, 'evakuasi', '211 minutes', '1 warga dari rumah di bawah lereng dievakuasi sementara ke Kantor Camat Sinjai Barat dan rumah kerabat.', 'BPBD Kab. Sinjai, TNI/Polri, perangkat desa'),
('K46', 3, 'pembersihan', '763 minutes', 'Pengerahan 1 unit ekskavator untuk membersihkan material longsor sepanjang ±42 m.', 'Dinas PUPR Kab. Sinjai'),
('K46', 4, 'perbaikan_darurat', '14207 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Sinjai'),
('K47', 1, 'kaji_cepat', '53 minutes', 'TRC BPBD Kab. Sinjai tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Sinjai Utara.', 'TRC BPBD Kab. Sinjai'),
('K47', 2, 'evakuasi', '112 minutes', 'Evakuasi 22 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Sinjai, Basarnas, TNI/Polri, Tagana'),
('K47', 3, 'pengungsian', '342 minutes', 'Posko pengungsian dibuka di Gedung Serbaguna Sinjai Utara. Tercatat 38 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Sinjai, Dinas Sosial, Pemerintah Kecamatan Sinjai Utara'),
('K47', 4, 'logistik', '571 minutes', 'Distribusi 79 paket sembako, 239 lembar selimut, 43 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Sinjai, BPBD Provinsi Sulawesi Selatan'),
('K47', 5, 'pembersihan', '8178 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Sinjai Utara.', 'BPBD Kab. Sinjai, Dinas Lingkungan Hidup, warga dan relawan'),
('K48', 1, 'kaji_cepat', '99 minutes', 'TRC BPBD Kab. Bulukumba melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Kindang.', 'TRC BPBD Kab. Bulukumba'),
('K48', 2, 'perbaikan_darurat', '12701 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Bulukumba'),
('K49', 1, 'kaji_cepat', '113 minutes', 'TRC BPBD Kab. Bantaeng melakukan kaji cepat: mengukur sebaran material longsor, memeriksa retakan tanah di lereng, dan mendata rumah di zona bahaya di Kecamatan Uluere.', 'TRC BPBD Kab. Bantaeng'),
('K49', 2, 'perbaikan_darurat', '13685 minutes', 'Pemasangan bronjong penahan tebing dan saluran pengalih air di atas lereng; jalan kembali dapat dilalui dua arah.', 'Dinas PUPR Kab. Bantaeng'),
('K50', 1, 'kaji_cepat', '77 minutes', 'TRC BPBD Kab. Jeneponto tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Binamu.', 'TRC BPBD Kab. Jeneponto'),
('K50', 2, 'pembersihan', '1835 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Binamu.', 'BPBD Kab. Jeneponto, Dinas Lingkungan Hidup, warga dan relawan'),
('K51', 1, 'kaji_cepat', '62 minutes', 'TRC BPBD Kab. Takalar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Polombangkeng Utara.', 'TRC BPBD Kab. Takalar'),
('K51', 2, 'evakuasi', '177 minutes', 'Evakuasi 27 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Takalar, Basarnas, TNI/Polri, Tagana'),
('K51', 3, 'pengungsian', '245 minutes', 'Posko pengungsian dibuka di Masjid Al-Ikhlas. Tercatat 58 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Takalar, Dinas Sosial, Pemerintah Kecamatan Polombangkeng Utara'),
('K51', 4, 'logistik', '446 minutes', 'Distribusi 86 paket sembako, 176 lembar selimut, 19 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Takalar, BPBD Provinsi Sulawesi Selatan'),
('K51', 5, 'pembersihan', '9383 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Polombangkeng Utara.', 'BPBD Kab. Takalar, Dinas Lingkungan Hidup, warga dan relawan'),
('K52', 1, 'kaji_cepat', '77 minutes', 'TRC BPBD Kab. Pangkajene dan Kepulauan tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Pangkajene.', 'TRC BPBD Kab. Pangkajene dan Kepulauan'),
('K52', 2, 'evakuasi', '178 minutes', 'Evakuasi 16 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Pangkajene dan Kepulauan, Basarnas, TNI/Polri, Tagana'),
('K52', 3, 'pengungsian', '296 minutes', 'Posko pengungsian dibuka di SMP Negeri 2 Pangkajene. Tercatat 33 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Pangkajene dan Kepulauan, Dinas Sosial, Pemerintah Kecamatan Pangkajene'),
('K52', 4, 'logistik', '730 minutes', 'Distribusi 60 paket sembako, 165 lembar selimut, 25 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Pangkajene dan Kepulauan, BPBD Provinsi Sulawesi Selatan'),
('K52', 5, 'pembersihan', '6517 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Pangkajene.', 'BPBD Kab. Pangkajene dan Kepulauan, Dinas Lingkungan Hidup, warga dan relawan'),
('K53', 1, 'kaji_cepat', '48 minutes', 'TRC BPBD Kab. Barru tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Barru.', 'TRC BPBD Kab. Barru'),
('K53', 2, 'pembersihan', '2551 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Barru.', 'BPBD Kab. Barru, Dinas Lingkungan Hidup, warga dan relawan'),
('K54', 1, 'kaji_cepat', '69 minutes', 'TRC BPBD Kab. Soppeng tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Marioriawa.', 'TRC BPBD Kab. Soppeng'),
('K54', 2, 'evakuasi', '121 minutes', 'Evakuasi 23 warga menggunakan perahu karet, diprioritaskan untuk lansia, balita, dan ibu hamil.', 'BPBD Kab. Soppeng, Basarnas, TNI/Polri, Tagana'),
('K54', 3, 'pengungsian', '290 minutes', 'Posko pengungsian dibuka di Masjid Nurul Huda. Tercatat 40 jiwa mengungsi; dapur umum mulai beroperasi.', 'BPBD Kab. Soppeng, Dinas Sosial, Pemerintah Kecamatan Marioriawa'),
('K54', 4, 'logistik', '538 minutes', 'Distribusi 43 paket sembako, 126 lembar selimut, 49 dus air mineral, dan perlengkapan bayi.', 'Dinas Sosial Kab. Soppeng, BPBD Provinsi Sulawesi Selatan'),
('K54', 5, 'pembersihan', '4942 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Marioriawa.', 'BPBD Kab. Soppeng, Dinas Lingkungan Hidup, warga dan relawan'),
('K55', 1, 'kaji_cepat', '54 minutes', 'TRC BPBD Kab. Kepulauan Selayar tiba di lokasi dan melakukan kaji cepat: pendataan rumah tergenang, warga rentan (lansia, balita, ibu hamil, penyandang disabilitas), dan titik genangan terdalam di Kecamatan Benteng.', 'TRC BPBD Kab. Kepulauan Selayar'),
('K55', 2, 'pembersihan', '4549 minutes', 'Kerja bakti membersihkan lumpur dan sampah di permukiman, saluran drainase, dan fasilitas umum; penyemprotan disinfektan di Kecamatan Benteng.', 'BPBD Kab. Kepulauan Selayar, Dinas Lingkungan Hidup, warga dan relawan');

INSERT INTO penanganan (kejadian_id, waktu, jenis, uraian, pelaksana, user_id, created_at)
SELECT k.id, k.waktu_kejadian + p.setelah, p.jenis, p.uraian, p.pelaksana, k.created_by, k.waktu_kejadian + p.setelah
FROM seed_penanganan p
JOIN seed_kejadian s ON s.ref = p.ref
JOIN kejadian k ON k.judul = s.judul AND k.is_simulasi = TRUE
WHERE (SELECT kejadian_baru FROM seed_status)
  AND NOT EXISTS (SELECT 1 FROM penanganan x WHERE x.kejadian_id = k.id)
ORDER BY k.id, p.urut;

-- 5c. riwayat perkembangan
CREATE TEMP TABLE seed_riwayat (
  ref VARCHAR(5), jenis VARCHAR(20), status_lama VARCHAR(20), status_baru VARCHAR(20),
  risiko_lama VARCHAR(20), risiko_baru VARCHAR(20), keterangan TEXT, setelah INTERVAL
) ON COMMIT DROP;

INSERT INTO seed_riwayat VALUES
('K01', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K01', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '79 minutes'),
('K01', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '114 minutes'),
('K01', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '265 minutes'),
('K01', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 318 KK / 1206 jiwa terdampak, 253 jiwa mengungsi.', '150 minutes'),
('K01', 'kondisi', NULL, NULL, NULL, NULL, 'Ketinggian air naik dari ±40 cm menjadi ±80 cm.', '180 minutes'),
('K01', 'risiko', NULL, NULL, 'sedang', 'tinggi', 'Tingkat risiko: Sedang → Tinggi. Ketinggian air naik menjadi ±80 cm.', '180 minutes'),
('K02', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K02', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '95 minutes'),
('K02', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '202 minutes'),
('K02', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '309 minutes'),
('K02', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 113 KK / 445 jiwa terdampak, 37 jiwa mengungsi.', '150 minutes'),
('K03', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K03', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '144 minutes'),
('K03', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '120 minutes'),
('K03', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '147 minutes'),
('K03', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengalihan jalan.', '161 minutes'),
('K03', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '539 minutes'),
('K03', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '686 minutes'),
('K03', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '810 minutes'),
('K03', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 13 KK / 53 jiwa terdampak, 30 jiwa mengungsi.', '150 minutes'),
('K04', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K04', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '67 minutes'),
('K04', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '203 minutes'),
('K04', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '266 minutes'),
('K04', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '562 minutes'),
('K04', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '770 minutes'),
('K04', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 262 KK / 989 jiwa terdampak, 166 jiwa mengungsi.', '150 minutes'),
('K04', 'kondisi', NULL, NULL, NULL, NULL, 'Ketinggian air naik dari ±55 cm menjadi ±100 cm.', '504 minutes'),
('K05', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K05', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '205 minutes'),
('K05', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '69 minutes'),
('K05', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '208 minutes'),
('K05', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '247 minutes'),
('K05', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '983 minutes'),
('K05', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 75 KK / 267 jiwa terdampak, 23 jiwa mengungsi.', '150 minutes'),
('K05', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '1080 minutes'),
('K06', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K06', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '720 minutes'),
('K06', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '63 minutes'),
('K06', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 8 KK / 28 jiwa terdampak.', '150 minutes'),
('K06', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '1728 minutes'),
('K07', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K07', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '84 minutes'),
('K07', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '121 minutes'),
('K07', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '324 minutes'),
('K07', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '792 minutes'),
('K07', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 62 KK / 216 jiwa terdampak, 19 jiwa mengungsi.', '150 minutes'),
('K07', 'kondisi', NULL, NULL, NULL, NULL, 'Ketinggian air naik dari ±25 cm menjadi ±60 cm.', '720 minutes'),
('K08', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K08', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '170 minutes'),
('K08', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '75 minutes'),
('K08', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '173 minutes'),
('K08', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '244 minutes'),
('K08', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '788 minutes'),
('K08', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 112 KK / 412 jiwa terdampak, 33 jiwa mengungsi.', '150 minutes'),
('K08', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '2592 minutes'),
('K09', 'dibuat', NULL, 'aktif', NULL, 'ekstrem', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K09', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '81 minutes'),
('K09', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '194 minutes'),
('K09', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '309 minutes'),
('K09', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 537 KK / 2058 jiwa terdampak, 1057 jiwa mengungsi.', '150 minutes'),
('K09', 'kondisi', NULL, NULL, NULL, NULL, 'Ketinggian air naik dari ±80 cm menjadi ±150 cm.', '396 minutes'),
('K10', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K10', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '109 minutes'),
('K10', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '134 minutes'),
('K10', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengalihan jalan.', '163 minutes'),
('K10', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '683 minutes'),
('K10', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '715 minutes'),
('K10', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '888 minutes'),
('K10', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 21 KK / 76 jiwa terdampak, 28 jiwa mengungsi.', '150 minutes'),
('K11', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K11', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '299 minutes'),
('K11', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '57 minutes'),
('K11', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '302 minutes'),
('K11', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '343 minutes'),
('K11', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 9 KK / 32 jiwa terdampak, 2 jiwa mengungsi.', '150 minutes'),
('K12', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K12', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '96 minutes'),
('K12', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengalihan jalan.', '128 minutes'),
('K12', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '162 minutes'),
('K12', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '338 minutes'),
('K12', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '709 minutes'),
('K12', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '884 minutes'),
('K12', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 21 KK / 77 jiwa terdampak, 24 jiwa mengungsi.', '150 minutes'),
('K13', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K13', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '202 minutes'),
('K13', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '52 minutes'),
('K13', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengalihan jalan.', '205 minutes'),
('K13', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '233 minutes'),
('K13', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '481 minutes'),
('K13', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 14 KK / 55 jiwa terdampak, 9 jiwa mengungsi.', '150 minutes'),
('K14', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K14', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '97 minutes'),
('K14', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '90 minutes'),
('K14', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengalihan jalan.', '100 minutes'),
('K14', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '248 minutes'),
('K14', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '536 minutes'),
('K14', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '1247 minutes'),
('K14', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1782 minutes'),
('K14', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 13 KK / 53 jiwa terdampak, 19 jiwa mengungsi.', '150 minutes'),
('K15', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K15', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '58 minutes'),
('K15', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '210 minutes'),
('K15', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '281 minutes'),
('K15', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '784 minutes'),
('K15', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Layanan kesehatan.', '1272 minutes'),
('K15', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1556 minutes'),
('K15', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 303 KK / 1050 jiwa terdampak, 179 jiwa mengungsi.', '150 minutes'),
('K16', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K16', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '127 minutes'),
('K16', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '53 minutes'),
('K16', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '130 minutes'),
('K16', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '304 minutes'),
('K16', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '981 minutes'),
('K16', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 41 KK / 154 jiwa terdampak, 8 jiwa mengungsi.', '150 minutes'),
('K17', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K17', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '111 minutes'),
('K17', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '58 minutes'),
('K17', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '114 minutes'),
('K17', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '303 minutes'),
('K17', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '578 minutes'),
('K17', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 81 KK / 294 jiwa terdampak, 32 jiwa mengungsi.', '150 minutes'),
('K17', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '4320 minutes'),
('K18', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K18', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '160 minutes'),
('K18', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '70 minutes'),
('K18', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '163 minutes'),
('K18', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '324 minutes'),
('K18', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '954 minutes'),
('K18', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 46 KK / 177 jiwa terdampak, 3 jiwa mengungsi.', '150 minutes'),
('K18', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '2664 minutes'),
('K19', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K19', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '129 minutes'),
('K19', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '56 minutes'),
('K19', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengalihan jalan.', '132 minutes'),
('K19', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '226 minutes'),
('K19', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '480 minutes'),
('K19', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 7 KK / 26 jiwa terdampak, 6 jiwa mengungsi.', '150 minutes'),
('K20', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K20', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '166 minutes'),
('K20', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '9794 minutes'),
('K20', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '47 minutes'),
('K20', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '169 minutes'),
('K20', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '357 minutes'),
('K20', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '528 minutes'),
('K20', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '7550 minutes'),
('K20', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 85 KK / 321 jiwa terdampak, 1 jiwa mengungsi.', '150 minutes'),
('K20', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '5876 minutes'),
('K21', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K21', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '11716 minutes'),
('K21', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '13948 minutes'),
('K21', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '76 minutes'),
('K21', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '11719 minutes'),
('K21', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 2 KK / 8 jiwa terdampak.', '150 minutes'),
('K22', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K22', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '266 minutes'),
('K22', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '12148 minutes'),
('K22', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '72 minutes'),
('K22', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '269 minutes'),
('K22', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '536 minutes'),
('K22', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '9737 minutes'),
('K22', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 16 KK / 58 jiwa terdampak, 15 jiwa mengungsi.', '150 minutes'),
('K23', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K23', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '7974 minutes'),
('K23', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '9784 minutes'),
('K23', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '73 minutes'),
('K23', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '7977 minutes'),
('K23', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 22 KK / 82 jiwa terdampak.', '150 minutes'),
('K23', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '5870 minutes'),
('K24', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K24', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '147 minutes'),
('K24', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '9844 minutes'),
('K24', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '68 minutes'),
('K24', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '150 minutes'),
('K24', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '308 minutes'),
('K24', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '917 minutes'),
('K24', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '8209 minutes'),
('K24', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 128 KK / 454 jiwa terdampak, 13 jiwa mengungsi.', '150 minutes'),
('K24', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '5906 minutes'),
('K25', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K25', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '116 minutes'),
('K25', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '8087 minutes'),
('K25', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '77 minutes'),
('K25', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '119 minutes'),
('K25', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '352 minutes'),
('K25', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '655 minutes'),
('K25', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '6823 minutes'),
('K25', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 149 KK / 549 jiwa terdampak, 39 jiwa mengungsi.', '150 minutes'),
('K25', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '4852 minutes'),
('K26', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K26', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '2074 minutes'),
('K26', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '2509 minutes'),
('K26', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '52 minutes'),
('K26', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '2077 minutes'),
('K26', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 27 KK / 102 jiwa terdampak.', '150 minutes'),
('K26', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '1506 minutes'),
('K27', 'dibuat', NULL, 'aktif', NULL, 'ekstrem', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K27', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '177 minutes'),
('K27', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '11060 minutes'),
('K27', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '61 minutes'),
('K27', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '180 minutes'),
('K27', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '282 minutes'),
('K27', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '748 minutes'),
('K27', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '1030 minutes'),
('K27', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Layanan kesehatan.', '1586 minutes'),
('K27', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '8389 minutes'),
('K27', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 1321 KK / 5046 jiwa terdampak, 1709 jiwa mengungsi.', '150 minutes'),
('K27', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '6636 minutes'),
('K28', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K28', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '186 minutes'),
('K28', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '6351 minutes'),
('K28', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '58 minutes'),
('K28', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '189 minutes'),
('K28', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '304 minutes'),
('K28', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '507 minutes'),
('K28', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Layanan kesehatan.', '1375 minutes'),
('K28', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1400 minutes'),
('K28', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '5358 minutes'),
('K28', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 325 KK / 1178 jiwa terdampak, 199 jiwa mengungsi.', '150 minutes'),
('K28', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '3811 minutes'),
('K29', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K29', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '182 minutes'),
('K29', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '9169 minutes'),
('K29', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '62 minutes'),
('K29', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '185 minutes'),
('K29', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '263 minutes'),
('K29', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '1072 minutes'),
('K29', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '7133 minutes'),
('K29', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 120 KK / 417 jiwa terdampak, 29 jiwa mengungsi.', '150 minutes'),
('K29', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '5502 minutes'),
('K30', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K30', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '116 minutes'),
('K30', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '3826 minutes'),
('K30', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '87 minutes'),
('K30', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '119 minutes'),
('K30', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '228 minutes'),
('K30', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '704 minutes'),
('K30', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Layanan kesehatan.', '933 minutes'),
('K30', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1062 minutes'),
('K30', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '2908 minutes'),
('K30', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 411 KK / 1479 jiwa terdampak, 486 jiwa mengungsi.', '150 minutes'),
('K30', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '2296 minutes'),
('K31', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K31', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '111 minutes'),
('K31', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '4399 minutes'),
('K31', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '61 minutes'),
('K31', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '114 minutes'),
('K31', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '215 minutes'),
('K31', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '925 minutes'),
('K31', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '3389 minutes'),
('K31', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 141 KK / 498 jiwa terdampak, 9 jiwa mengungsi.', '150 minutes'),
('K31', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '2640 minutes'),
('K32', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K32', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '296 minutes'),
('K32', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '21237 minutes'),
('K32', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '71 minutes'),
('K32', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '299 minutes'),
('K32', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '754 minutes'),
('K32', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '805 minutes'),
('K32', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1558 minutes'),
('K32', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '16269 minutes'),
('K32', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 18 KK / 70 jiwa terdampak, 34 jiwa mengungsi.', '150 minutes'),
('K33', 'dibuat', NULL, 'aktif', NULL, 'ekstrem', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K33', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '138 minutes'),
('K33', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '17304 minutes'),
('K33', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '96 minutes'),
('K33', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '141 minutes'),
('K33', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '343 minutes'),
('K33', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '745 minutes'),
('K33', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1049 minutes'),
('K33', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Layanan kesehatan.', '1065 minutes'),
('K33', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '13925 minutes'),
('K33', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 757 KK / 2669 jiwa terdampak, 969 jiwa mengungsi.', '150 minutes'),
('K33', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '10383 minutes'),
('K34', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K34', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '218 minutes'),
('K34', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '22707 minutes'),
('K34', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '97 minutes'),
('K34', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '221 minutes'),
('K34', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '774 minutes'),
('K34', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1012 minutes'),
('K34', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '1176 minutes'),
('K34', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '18685 minutes'),
('K34', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 30 KK / 121 jiwa terdampak, 43 jiwa mengungsi.', '150 minutes'),
('K35', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K35', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '197 minutes'),
('K35', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '9672 minutes'),
('K35', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '57 minutes'),
('K35', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '200 minutes'),
('K35', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '230 minutes'),
('K35', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '794 minutes'),
('K35', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '7736 minutes'),
('K35', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 79 KK / 286 jiwa terdampak, 18 jiwa mengungsi.', '150 minutes'),
('K35', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '5803 minutes'),
('K36', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K36', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '234 minutes'),
('K36', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '20798 minutes'),
('K36', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '121 minutes'),
('K36', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '237 minutes'),
('K36', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '638 minutes'),
('K36', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '16666 minutes'),
('K36', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 13 KK / 53 jiwa terdampak, 9 jiwa mengungsi.', '150 minutes'),
('K37', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K37', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '125 minutes'),
('K37', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '22850 minutes'),
('K37', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '81 minutes'),
('K37', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '128 minutes'),
('K37', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '340 minutes'),
('K37', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '17538 minutes'),
('K37', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 9 KK / 33 jiwa terdampak, 6 jiwa mengungsi.', '150 minutes'),
('K38', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh petugas wilayah berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K38', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '239 minutes'),
('K38', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '13315 minutes'),
('K38', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '92 minutes'),
('K38', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '242 minutes'),
('K38', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '416 minutes'),
('K38', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '871 minutes'),
('K38', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1156 minutes'),
('K38', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '10035 minutes'),
('K38', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 18 KK / 65 jiwa terdampak, 30 jiwa mengungsi.', '150 minutes'),
('K39', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K39', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '10413 minutes'),
('K39', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '13756 minutes'),
('K39', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '73 minutes'),
('K39', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '10416 minutes'),
('K39', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 3 KK / 10 jiwa terdampak.', '150 minutes'),
('K40', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K40', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '799 minutes'),
('K40', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '6669 minutes'),
('K40', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '82 minutes'),
('K40', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '802 minutes'),
('K40', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '5636 minutes'),
('K40', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 4 KK / 15 jiwa terdampak.', '150 minutes'),
('K41', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K41', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '144 minutes'),
('K41', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '13215 minutes'),
('K41', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '70 minutes'),
('K41', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '147 minutes'),
('K41', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '264 minutes'),
('K41', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '862 minutes'),
('K41', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '9991 minutes'),
('K41', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 82 KK / 286 jiwa terdampak, 20 jiwa mengungsi.', '150 minutes'),
('K41', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '7929 minutes'),
('K42', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K42', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '209 minutes'),
('K42', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '16397 minutes'),
('K42', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '58 minutes'),
('K42', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '212 minutes'),
('K42', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '274 minutes'),
('K42', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '702 minutes'),
('K42', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '1126 minutes'),
('K42', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Layanan kesehatan.', '1764 minutes'),
('K42', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '13269 minutes'),
('K42', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 158 KK / 611 jiwa terdampak, 156 jiwa mengungsi.', '150 minutes'),
('K42', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '9838 minutes'),
('K43', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K43', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '7312 minutes'),
('K43', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '9231 minutes'),
('K43', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '69 minutes'),
('K43', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '7315 minutes'),
('K43', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 9 KK / 32 jiwa terdampak.', '150 minutes'),
('K43', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '5539 minutes'),
('K44', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K44', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '192 minutes'),
('K44', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '3773 minutes'),
('K44', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '54 minutes'),
('K44', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '195 minutes'),
('K44', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '304 minutes'),
('K44', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '920 minutes'),
('K44', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '2977 minutes'),
('K44', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 126 KK / 479 jiwa terdampak, 36 jiwa mengungsi.', '150 minutes'),
('K44', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '2264 minutes'),
('K45', 'dibuat', NULL, 'aktif', NULL, 'tinggi', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K45', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '184 minutes'),
('K45', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '4019 minutes'),
('K45', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '80 minutes'),
('K45', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '187 minutes'),
('K45', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '252 minutes'),
('K45', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '529 minutes'),
('K45', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Koordinasi.', '1293 minutes'),
('K45', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Layanan kesehatan.', '1651 minutes'),
('K45', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '3381 minutes'),
('K45', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 252 KK / 919 jiwa terdampak, 148 jiwa mengungsi.', '150 minutes'),
('K45', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '2412 minutes'),
('K46', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K46', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '211 minutes'),
('K46', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '17025 minutes'),
('K46', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '120 minutes'),
('K46', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '214 minutes'),
('K46', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '766 minutes'),
('K46', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '14210 minutes'),
('K46', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 12 KK / 46 jiwa terdampak, 1 jiwa mengungsi.', '150 minutes'),
('K47', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K47', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '112 minutes'),
('K47', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '10818 minutes'),
('K47', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '56 minutes'),
('K47', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '115 minutes'),
('K47', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '345 minutes'),
('K47', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '574 minutes'),
('K47', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '8181 minutes'),
('K47', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 111 KK / 429 jiwa terdampak, 38 jiwa mengungsi.', '150 minutes'),
('K47', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '6491 minutes'),
('K48', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K48', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '12701 minutes'),
('K48', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '16406 minutes'),
('K48', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '102 minutes'),
('K48', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '12704 minutes'),
('K48', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 1 KK / 3 jiwa terdampak.', '150 minutes'),
('K49', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K49', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '13685 minutes'),
('K49', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Jalan kembali dapat dilalui dan lereng dinyatakan stabil.', '16563 minutes'),
('K49', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '116 minutes'),
('K49', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Perbaikan darurat.', '13688 minutes'),
('K49', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 3 KK / 10 jiwa terdampak.', '150 minutes'),
('K50', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K50', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '1835 minutes'),
('K50', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '2435 minutes'),
('K50', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '80 minutes'),
('K50', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '1838 minutes'),
('K50', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 23 KK / 93 jiwa terdampak.', '150 minutes'),
('K50', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '1461 minutes'),
('K51', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K51', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '177 minutes'),
('K51', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '11480 minutes'),
('K51', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '65 minutes'),
('K51', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '180 minutes'),
('K51', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '248 minutes'),
('K51', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '449 minutes'),
('K51', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '9386 minutes'),
('K51', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 144 KK / 582 jiwa terdampak, 58 jiwa mengungsi.', '150 minutes'),
('K51', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '6888 minutes'),
('K52', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K52', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '178 minutes'),
('K52', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '8046 minutes'),
('K52', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '80 minutes'),
('K52', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '181 minutes'),
('K52', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '299 minutes'),
('K52', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '733 minutes'),
('K52', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '6520 minutes'),
('K52', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 103 KK / 378 jiwa terdampak, 33 jiwa mengungsi.', '150 minutes'),
('K52', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '4827 minutes'),
('K53', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K53', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '2551 minutes'),
('K53', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '3203 minutes'),
('K53', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '51 minutes'),
('K53', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '2554 minutes'),
('K53', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 13 KK / 52 jiwa terdampak.', '150 minutes'),
('K53', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '1922 minutes'),
('K54', 'dibuat', NULL, 'aktif', NULL, 'sedang', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K54', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '121 minutes'),
('K54', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '6190 minutes'),
('K54', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '72 minutes'),
('K54', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Evakuasi.', '124 minutes'),
('K54', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pengungsian.', '293 minutes'),
('K54', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Bantuan logistik.', '541 minutes'),
('K54', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '4945 minutes'),
('K54', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 106 KK / 369 jiwa terdampak, 40 jiwa mengungsi.', '150 minutes'),
('K54', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '3714 minutes'),
('K55', 'dibuat', NULL, 'aktif', NULL, 'rendah', 'Kejadian pertama kali dilaporkan oleh admin SIAGA berdasarkan laporan warga ke posko BPBD.', '30 minutes'),
('K55', 'status', 'aktif', 'penanganan', NULL, NULL, 'Status: Aktif → Dalam penanganan. Tim gabungan mulai bekerja di lokasi.', '4549 minutes'),
('K55', 'status', 'penanganan', 'selesai', NULL, NULL, 'Status: Dalam penanganan → Selesai. Air telah surut, warga kembali ke rumah masing-masing.', '5859 minutes'),
('K55', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Kaji cepat.', '57 minutes'),
('K55', 'penanganan', NULL, NULL, NULL, NULL, 'Catatan penanganan ditambahkan: Pembersihan.', '4552 minutes'),
('K55', 'dampak', NULL, NULL, NULL, NULL, 'Data dampak diperbarui: 22 KK / 87 jiwa terdampak.', '150 minutes'),
('K55', 'kondisi', NULL, NULL, NULL, NULL, 'Air mulai surut perlahan; sebagian warga kembali untuk membersihkan rumah.', '3516 minutes');

INSERT INTO kejadian_riwayat (kejadian_id, jenis, status_lama, status_baru, risiko_lama_id, risiko_baru_id,
                              keterangan, user_id, created_at)
SELECT k.id, r.jenis, r.status_lama, r.status_baru, rl.id,
       COALESCE(rb.id, CASE WHEN r.jenis = 'dibuat' THEN k.tingkat_risiko_id END),
       r.keterangan, k.created_by, k.waktu_kejadian + r.setelah
FROM seed_riwayat r
JOIN seed_kejadian s ON s.ref = r.ref
JOIN kejadian k ON k.judul = s.judul AND k.is_simulasi = TRUE
LEFT JOIN tingkat_risiko rl ON rl.kode = r.risiko_lama
LEFT JOIN tingkat_risiko rb ON rb.kode = r.risiko_baru
WHERE (SELECT kejadian_baru FROM seed_status)
  AND NOT EXISTS (SELECT 1 FROM kejadian_riwayat x WHERE x.kejadian_id = k.id)
ORDER BY k.id, r.setelah;

INSERT INTO log_aktivitas (user_id, aksi, entitas, entitas_id, keterangan, created_at)
SELECT k.created_by, 'tambah', 'kejadian', k.id, 'Menambahkan kejadian: ' || k.judul, k.created_at
FROM kejadian k
WHERE k.is_simulasi = TRUE AND (SELECT kejadian_baru FROM seed_status)
  AND NOT EXISTS (SELECT 1 FROM log_aktivitas l WHERE l.entitas = 'kejadian' AND l.entitas_id = k.id);

-- 6. risiko wilayah (simulasi)
INSERT INTO risiko_wilayah (kabupaten_id, kategori_id, tingkat_risiko_id, deskripsi, faktor, updated_by)
SELECT hitung.kabupaten_id,
       hitung.kategori_id,
       tr.id,
       'Penilaian simulasi untuk ' || hitung.kategori_nama || ' di ' || hitung.kabupaten_nama || '.',
       'Terdapat ' || hitung.jumlah || ' kejadian ' || LOWER(hitung.kategori_nama)
         || ' dalam 12 bulan terakhir pada data SIAGA'
         || CASE WHEN hitung.risiko_aktif > 0
                 THEN ', dengan kejadian belum selesai bertingkat risiko tertinggi ' ||
                      (SELECT nama FROM tingkat_risiko WHERE urutan = hitung.risiko_aktif) || '.'
                 ELSE '.' END
         || ' (Aturan simulasi: 0 = Rendah, 1–2 = Sedang, 3–4 = Tinggi, ≥5 = Ekstrem.)',
       (SELECT id FROM users WHERE email = 'admin@siaga.id')
FROM (
  SELECT kb.id AS kabupaten_id, kb.nama AS kabupaten_nama,
         kt.id AS kategori_id, kt.nama AS kategori_nama,
         COUNT(k.id) AS jumlah,
         COALESCE(MAX(CASE WHEN k.status <> 'selesai' THEN r.urutan END), 0) AS risiko_aktif
  FROM kabupaten kb
  CROSS JOIN kategori_bencana kt
  LEFT JOIN kejadian k ON k.kabupaten_id = kb.id
                      AND k.kategori_id = kt.id
                      AND k.diarsipkan_at IS NULL
                      AND k.waktu_kejadian >= NOW() - INTERVAL '12 months'
  LEFT JOIN tingkat_risiko r ON r.id = k.tingkat_risiko_id
  GROUP BY kb.id, kb.nama, kt.id, kt.nama
) AS hitung
JOIN tingkat_risiko tr ON tr.urutan = GREATEST(
       CASE WHEN hitung.jumlah = 0 THEN 1
            WHEN hitung.jumlah <= 2 THEN 2
            WHEN hitung.jumlah <= 4 THEN 3
            ELSE 4 END,
       hitung.risiko_aktif)
ON CONFLICT (kabupaten_id, kategori_id) DO NOTHING;

INSERT INTO risiko_wilayah_riwayat (risiko_wilayah_id, tingkat_baru_id, faktor, user_id, created_at)
SELECT rw.id, rw.tingkat_risiko_id, rw.faktor, rw.updated_by, rw.updated_at
FROM risiko_wilayah rw
WHERE NOT EXISTS (SELECT 1 FROM risiko_wilayah_riwayat h WHERE h.risiko_wilayah_id = rw.id);

-- 7. peringatan dini (simulasi)
CREATE TEMP TABLE seed_peringatan (
  judul       VARCHAR(200),
  jenis       VARCHAR(20),
  tingkat     VARCHAR(20),
  deskripsi   TEXT,
  arahan      TEXT,
  terbit_lalu INTERVAL,      -- diterbitkan berapa lama yang lalu
  durasi      INTERVAL,      -- masa berlaku (NULL = sampai diakhiri manual)
  status      VARCHAR(20),
  wilayah     TEXT,          -- daftar kode kabupaten dipisah koma
  pembuat     VARCHAR(150)
) ON COMMIT DROP;

INSERT INTO seed_peringatan VALUES
('[Simulasi] Siaga banjir Gowa, Makassar, Maros, dan Takalar','banjir','siaga',
 'Curah hujan tinggi diperkirakan berlanjut 1–2 hari ke depan. Debit Sungai Jeneberang dan Sungai Tallo meningkat.',
 'Pindahkan barang berharga ke tempat tinggi, siapkan tas siaga, hindari bantaran sungai, dan ikuti arahan petugas setempat.',
 '6 hours','2 days','aktif','73.06,73.71,73.09,73.05','admin@siaga.id'),
('[Simulasi] Awas banjir di Kabupaten Luwu Utara','banjir','awas',
 'Sungai Masamba meluap dan arus deras masih terjadi. Hujan di wilayah hulu belum berhenti.',
 'Segera evakuasi ke titik kumpul/posko terdekat, jauhi aliran sungai, dan jangan menyeberangi arus banjir.',
 '10 hours','1 day','aktif','73.22','petugasluwuutara@siaga.id'),
('[Simulasi] Waspada longsor wilayah pegunungan Toraja dan Enrekang','longsor','waspada',
 'Tanah di lereng-lereng jenuh air setelah hujan beberapa hari. Potensi longsor susulan di jalur pegunungan.',
 'Hindari beraktivitas di bawah tebing, waspadai retakan tanah dan suara gemuruh, kurangi perjalanan malam di jalur pegunungan.',
 '1 day','3 days','aktif','73.18,73.26,73.16','admin@siaga.id'),
('[Simulasi] Waspada banjir sekitar Danau Tempe','banjir','waspada',
 'Permukaan Danau Tempe masih tinggi dan berpotensi menggenangi permukiman di sekitarnya.',
 'Pantau ketinggian air, amankan ternak dan dokumen penting, siapkan perahu atau sarana evakuasi.',
 '2 days',NULL,'aktif','73.13,73.14,73.12','admin@siaga.id'),
('[Simulasi] Waspada banjir di Kabupaten Bone','banjir','waspada',
 'Hujan intensitas sedang hingga lebat di sebagian wilayah Bone.',
 'Bersihkan saluran air di sekitar rumah dan pantau informasi terbaru.',
 '4 days','3 days','aktif','73.08','admin@siaga.id'),
('[Simulasi] Siaga longsor Luwu dan Palopo','longsor','siaga',
 'Hujan lebat berhari-hari meningkatkan potensi longsor di lereng perbukitan.',
 'Warga di lereng perbukitan disarankan mengungsi sementara saat hujan lebat.',
 '30 days','3 days','berakhir','73.17,73.73','admin@siaga.id'),
('[Simulasi] Waspada banjir Kabupaten Pinrang','banjir','waspada',
 'Debit sungai meningkat akibat hujan di wilayah hulu.',
 'Hindari bantaran sungai dan siapkan perlengkapan darurat.',
 '72 days','2 days','berakhir','73.15','admin@siaga.id'),
('[Simulasi] Siaga banjir Kota Makassar','banjir','siaga',
 'Hujan ekstrem bersamaan dengan pasang air laut.',
 'Waspadai genangan di kawasan rendah dan pesisir.',
 '340 days','4 days','berakhir','73.71','petugasmakassar@siaga.id'),
('[Simulasi] Waspada longsor Sinjai dan Bulukumba','longsor','waspada',
 'Peringatan dibatalkan karena intensitas hujan menurun.',
 'Tetap pantau informasi resmi.',
 '130 days','2 days','dibatalkan','73.07,73.02','admin@siaga.id');

-- Peringatan Bone sengaja sudah lewat masa berlakunya; aplikasi otomatis mengubahnya jadi "berakhir"
INSERT INTO peringatan (judul, kategori_id, tingkat_peringatan_id, deskripsi, arahan,
                        waktu_terbit, berlaku_sampai, status, is_simulasi, created_by, created_at, updated_at)
SELECT s.judul, kt.id, tp.id, s.deskripsi, s.arahan,
       NOW() - s.terbit_lalu, NOW() - s.terbit_lalu + s.durasi, s.status, TRUE, u.id,
       NOW() - s.terbit_lalu, NOW() - s.terbit_lalu
FROM seed_peringatan s
JOIN kategori_bencana kt  ON kt.kode = s.jenis
JOIN tingkat_peringatan tp ON tp.kode = s.tingkat
JOIN users u              ON u.email = s.pembuat
WHERE NOT EXISTS (SELECT 1 FROM peringatan WHERE is_simulasi = TRUE);

-- string_to_array memecah "73.06,73.71" menjadi daftar kode
INSERT INTO peringatan_wilayah (peringatan_id, kabupaten_id)
SELECT p.id, kb.id
FROM seed_peringatan s
JOIN peringatan p ON p.judul = s.judul AND p.is_simulasi = TRUE
JOIN kabupaten kb ON kb.kode = ANY (string_to_array(s.wilayah, ','))
WHERE (SELECT peringatan_baru FROM seed_status)
ON CONFLICT DO NOTHING;

-- 8. notifikasi contoh untuk masyarakat (sesuai wilayah pantauan masing-masing)
INSERT INTO notifikasi (user_id, tipe, judul, pesan, link, peringatan_id, created_at)
SELECT u.id, 'peringatan_baru', 'Peringatan dini: ' || tp.nama,
       p.judul, '/peringatan/' || p.id, p.id, p.waktu_terbit
FROM users u
JOIN peringatan p ON p.is_simulasi = TRUE AND p.status = 'aktif'
JOIN tingkat_peringatan tp ON tp.id = p.tingkat_peringatan_id
WHERE u.role = 'masyarakat'
  AND EXISTS (SELECT 1 FROM peringatan_wilayah pw
              JOIN wilayah_pantauan wp ON wp.kabupaten_id = pw.kabupaten_id AND wp.user_id = u.id
              WHERE pw.peringatan_id = p.id)
  AND NOT EXISTS (SELECT 1 FROM notifikasi n WHERE n.user_id = u.id AND n.tipe = 'peringatan_baru')
  AND (SELECT kejadian_baru FROM seed_status);

INSERT INTO notifikasi (user_id, tipe, judul, pesan, link, kejadian_id, created_at)
SELECT u.id, 'kejadian_baru', 'Kejadian baru: ' || kt.nama || ' di ' || kb.nama,
       k.judul, '/kejadian/' || k.id, k.id, k.created_at
FROM users u
JOIN wilayah_pantauan wp ON wp.user_id = u.id
JOIN kejadian k ON k.kabupaten_id = wp.kabupaten_id AND k.status <> 'selesai' AND k.is_simulasi = TRUE
JOIN kategori_bencana kt ON kt.id = k.kategori_id
JOIN kabupaten kb ON kb.id = k.kabupaten_id
WHERE u.role = 'masyarakat'
  AND NOT EXISTS (SELECT 1 FROM notifikasi n WHERE n.user_id = u.id AND n.tipe = 'kejadian_baru')
  AND (SELECT kejadian_baru FROM seed_status);

-- Perkembangan penanganan (contoh: evakuasi & posko) untuk kejadian di wilayah pantauan
INSERT INTO notifikasi (user_id, tipe, judul, pesan, link, kejadian_id, created_at, is_read)
SELECT u.id, 'kejadian_update', 'Perkembangan: ' || kb.nama,
       'Penanganan baru pada ' || k.judul || ': ' || LEFT(pn.uraian, 120),
       '/kejadian/' || k.id, k.id, pn.waktu, TRUE
FROM users u
JOIN wilayah_pantauan wp ON wp.user_id = u.id
JOIN kejadian k ON k.kabupaten_id = wp.kabupaten_id AND k.is_simulasi = TRUE AND k.status <> 'selesai'
JOIN kabupaten kb ON kb.id = k.kabupaten_id
JOIN penanganan pn ON pn.kejadian_id = k.id AND pn.jenis IN ('evakuasi', 'pengungsian')
WHERE u.role = 'masyarakat'
  AND NOT EXISTS (SELECT 1 FROM notifikasi n WHERE n.user_id = u.id AND n.tipe = 'kejadian_update')
  AND (SELECT kejadian_baru FROM seed_status);

-- 9. informasi publik
INSERT INTO informasi_publik (judul, isi, tipe, created_by)
SELECT v.judul, v.isi, v.tipe, (SELECT id FROM users WHERE email = 'admin@siaga.id')
FROM (VALUES
  ('Data yang ditampilkan adalah data simulasi',
   'Seluruh kejadian dan peringatan bertanda [Simulasi] dibuat untuk demonstrasi sistem SIAGA, bukan laporan kejadian nyata. Untuk informasi resmi, ikuti kanal BPBD Provinsi Sulawesi Selatan, BNPB, dan BMKG.',
   'pengumuman'),
  ('Sebelum banjir datang',
   'Bersihkan saluran air, simpan dokumen penting dalam wadah kedap air, siapkan tas siaga berisi senter, obat-obatan, makanan, dan air minum, serta kenali jalur evakuasi terdekat.',
   'edukasi'),
  ('Tanda-tanda awal tanah longsor',
   'Muncul retakan pada tanah atau dinding rumah, pohon/tiang miring, mata air baru yang keruh, dan suara gemuruh dari lereng. Segera menjauh dari lereng bila tanda-tanda ini terlihat.',
   'edukasi'),
  ('Memahami Waspada, Siaga, dan Awas',
   'Waspada berarti potensi bencana mulai terlihat. Siaga berarti potensi meningkat dan warga perlu bersiap. Awas berarti bencana sangat mungkin atau sedang terjadi sehingga perlu tindakan penyelamatan segera.',
   'edukasi')
) AS v(judul, isi, tipe)
WHERE NOT EXISTS (SELECT 1 FROM informasi_publik);

-- 10. data tambahan dari web (disalin dari database lokal, 9 Des 2026)
-- Memakai judul kejadian dan email, bukan id. Waktu dihitung dari waktu kejadiannya.
-- Hanya dijalankan saat data simulasi baru pertama kali dibuat (database kosong),
-- jadi di database yang sudah dipakai, perubahan lewat web tidak ditimpa atau dikembalikan.

-- wilayah pantauan Hanni Pham: tambah Takalar, hanya bila pantauannya masih bawaan (Gowa & Maros)
INSERT INTO wilayah_pantauan (user_id, kabupaten_id)
SELECT u.id, kb.id
FROM users u, kabupaten kb
WHERE u.email = 'warga@gmail.com' AND kb.kode = '73.05' AND (SELECT kejadian_baru FROM seed_status)
  AND (SELECT array_agg(k2.kode ORDER BY k2.kode) FROM wilayah_pantauan wp JOIN kabupaten k2 ON k2.id = wp.kabupaten_id
       WHERE wp.user_id = u.id) = ARRAY['73.06', '73.09']::varchar[]
ON CONFLICT DO NOTHING;

-- pengubah terakhir kejadian (hanya bila belum pernah diubah)
UPDATE kejadian k
SET updated_by = u.id, updated_at = k.waktu_kejadian + v.setelah::interval
FROM (VALUES
  ('[Simulasi] Banjir di Kelurahan Sungguminasa, Somba Opu', 'petugasgowa@siaga.id', '5 hours 7 minutes 28.097126 seconds'),
  ('[Simulasi] Banjir di Kecamatan Turikale', 'petugasmaros@siaga.id', '22 hours 48 minutes 59.397331 seconds'),
  ('[Simulasi] Longsor di jalan poros Baraka', 'petugasenrekang@siaga.id', '60 hours 56 minutes 57.242522 seconds'),
  ('[Simulasi] Longsor di lereng Makale', 'petugastoraja@siaga.id', '19 hours 0 minutes 54.744749 seconds')
) AS v(judul, email, setelah)
JOIN users u ON u.email = v.email
WHERE k.judul = v.judul AND k.is_simulasi = TRUE AND k.updated_by IS NULL AND (SELECT kejadian_baru FROM seed_status);

-- data dampak yang diperbarui petugas (hanya bila masih sama dengan data awal seed)
UPDATE dampak_kejadian d
SET luka = v.luka, mengungsi_jiwa = v.mengungsi, terdampak_jiwa = v.jiwa,
    rumah_rusak_sedang = v.sedang, rumah_rusak_berat = v.berat,
    fasilitas_umum = v.fasum, posko_pengungsian = v.posko, kebutuhan_mendesak = v.kebutuhan,
    updated_by = u.id, updated_at = k.waktu_kejadian + v.setelah::interval
FROM (VALUES
  ('[Simulasi] Banjir di Kecamatan Turikale', 0, 50, 216, 0, 0, 'Jalanan tak bisa dilewati', 'Balai Desa Turikale', 'Selimut, tikar, popok bayi, dan pembalut, bahan logistik', 'petugasmaros@siaga.id', '22 hours 48 minutes 59.397331 seconds'),
  ('[Simulasi] Longsor di lereng Makale', 10, 57, 121, 15, 6, 'Rumah-rumah kehilangan akses jalan', 'Masjid Nurul Huda dan Masjid Al Ayyubi', 'Tenda pengungsian, matras, popok, dan segala kebutuhan logistik', 'petugastoraja@siaga.id', '19 hours 0 minutes 54.744749 seconds')
) AS v(judul, luka, mengungsi, jiwa, sedang, berat, fasum, posko, kebutuhan, email, setelah)
JOIN kejadian k ON k.judul = v.judul AND k.is_simulasi = TRUE
JOIN users u ON u.email = v.email
WHERE d.kejadian_id = k.id AND d.updated_at = k.created_at AND (SELECT kejadian_baru FROM seed_status);

-- penanganan yang dicatat lewat web
INSERT INTO penanganan (kejadian_id, waktu, jenis, uraian, pelaksana, user_id, created_at)
SELECT k.id, k.waktu_kejadian + v.waktu::interval, v.jenis, v.uraian, v.pelaksana, u.id, k.waktu_kejadian + v.dibuat::interval
FROM (VALUES
  ('[Simulasi] Genangan banjir di Kecamatan Pallangga', 'logistik', 'Memberikan kebutuhan pokok', 'TRC BPBD Kab. Gowa', 'petugasgowa@siaga.id', '11 hours 20 minutes 55.267017 seconds', '11 hours 23 minutes 11.202405 seconds'),
  ('[Simulasi] Banjir di Kecamatan Turikale', 'pengungsian', 'Pemberian fasilitas kepada warga pengungsian', 'TRC BPBD Kab. Maros', 'petugasmaros@siaga.id', '22 hours 45 minutes 55.267017 seconds', '22 hours 47 minutes 56.386446 seconds'),
  ('[Simulasi] Banjir di Kelurahan Antang, Manggala', 'kesehatan', 'Pengiriman bantuan kesehatan kepada yang terdampak', 'TRC BPBD Kota Makassar', 'petugasmakassar@siaga.id', '16 hours 49 minutes 55.267017 seconds', '16 hours 51 minutes 36.574635 seconds'),
  ('[Simulasi] Longsor di lereng Makale', 'perbaikan_darurat', 'Perbaikan jalan akibat longsor', 'TRC BPBD Kab. Tana Toraja', 'petugastoraja@siaga.id', '19 hours 0 minutes 55.267017 seconds', '19 hours 2 minutes 21.910462 seconds')
) AS v(judul, jenis, uraian, pelaksana, email, waktu, dibuat)
JOIN kejadian k ON k.judul = v.judul AND k.is_simulasi = TRUE
JOIN users u ON u.email = v.email
WHERE (SELECT kejadian_baru FROM seed_status)
  AND NOT EXISTS (SELECT 1 FROM penanganan p WHERE p.kejadian_id = k.id AND p.jenis = v.jenis AND p.uraian = v.uraian);

-- riwayat perkembangan yang dicatat lewat web
INSERT INTO kejadian_riwayat (kejadian_id, jenis, keterangan, user_id, created_at)
SELECT k.id, v.jenis, v.keterangan, u.id, k.waktu_kejadian + v.setelah::interval
FROM (VALUES
  ('[Simulasi] Banjir di Kelurahan Sungguminasa, Somba Opu', 'foto', 'Kondisi Jala di Somba Opu', 'petugasgowa@siaga.id', '5 hours 7 minutes 18.609513 seconds'),
  ('[Simulasi] Banjir di Kelurahan Sungguminasa, Somba Opu', 'data', 'Data detail kejadian diperbarui.', 'petugasgowa@siaga.id', '5 hours 7 minutes 28.097126 seconds'),
  ('[Simulasi] Banjir di Kelurahan Sungguminasa, Somba Opu', 'foto', 'Kondisi Jalan di Somba Opu', 'petugasgowa@siaga.id', '5 hours 21 minutes 49.178774 seconds'),
  ('[Simulasi] Longsor di jalur Sabbang – Rongkong', 'foto', 'Longsor di Sabbang – Rongkong', 'admin@siaga.id', '24 hours 35 minutes 54.486028 seconds'),
  ('[Simulasi] Genangan banjir di Kecamatan Pallangga', 'penanganan', 'Bantuan logistik: Memberikan kebutuhan pokok', 'petugasgowa@siaga.id', '11 hours 23 minutes 11.202405 seconds'),
  ('[Simulasi] Banjir di Kecamatan Turikale', 'penanganan', 'Pengungsian & posko: Pemberian fasilitas kepada warga pengungsian', 'petugasmaros@siaga.id', '22 hours 47 minutes 56.386446 seconds'),
  ('[Simulasi] Banjir di Kecamatan Turikale', 'dampak', 'Data dampak diperbarui: mengungsi (jiwa) 19 → 50; fasilitas umum diperbarui; kebutuhan mendesak diperbarui.', 'petugasmaros@siaga.id', '22 hours 48 minutes 59.397331 seconds'),
  ('[Simulasi] Banjir di Kelurahan Antang, Manggala', 'penanganan', 'Layanan kesehatan: Pengiriman bantuan kesehatan kepada yang terdampak', 'petugasmakassar@siaga.id', '16 hours 51 minutes 36.574635 seconds'),
  ('[Simulasi] Longsor di jalan poros Baraka', 'kondisi', 'Jalan semakin tertutup dan akses penyaluran bantuan terhambat', 'petugasenrekang@siaga.id', '60 hours 56 minutes 57.242522 seconds'),
  ('[Simulasi] Longsor di lereng Makale', 'dampak', 'Data dampak diperbarui: luka-luka 1 → 10; mengungsi (jiwa) 24 → 57; terdampak (jiwa) 77 → 121; rumah rusak sedang 6 → 15; rumah rusak berat 3 → 6; fasilitas umum diperbarui; posko diperbarui; kebutuhan mendesak diperbarui.', 'petugastoraja@siaga.id', '19 hours 0 minutes 54.744749 seconds'),
  ('[Simulasi] Longsor di lereng Makale', 'penanganan', 'Perbaikan darurat: Perbaikan jalan akibat longsor', 'petugastoraja@siaga.id', '19 hours 2 minutes 21.910462 seconds')
) AS v(judul, jenis, keterangan, email, setelah)
JOIN kejadian k ON k.judul = v.judul AND k.is_simulasi = TRUE
JOIN users u ON u.email = v.email
WHERE (SELECT kejadian_baru FROM seed_status)
  AND NOT EXISTS (SELECT 1 FROM kejadian_riwayat r WHERE r.kejadian_id = k.id AND r.jenis = v.jenis AND r.keterangan = v.keterangan);

-- foto dokumentasi (file-nya ada di public/uploads/dokumentasi/), disambungkan ke catatan pemiliknya
INSERT INTO dokumentasi (kejadian_id, riwayat_id, penanganan_id, tahap, file_path, keterangan, waktu_foto, is_simulasi, diunggah_oleh, created_at)
SELECT k.id,
       (SELECT r.id FROM kejadian_riwayat r WHERE r.kejadian_id = k.id AND r.jenis = v.riwayat_jenis AND r.keterangan = v.riwayat_ket LIMIT 1),
       (SELECT p.id FROM penanganan p WHERE p.kejadian_id = k.id AND p.jenis = v.penanganan_jenis AND p.uraian = v.penanganan_uraian LIMIT 1),
       'penanganan', v.file_path, v.keterangan, k.waktu_kejadian + v.waktu::interval, FALSE, u.id, k.waktu_kejadian + v.dibuat::interval
FROM (VALUES
  ('[Simulasi] Banjir di Kelurahan Sungguminasa, Somba Opu', 'dokumentasi/699babe0-90d5-4bd8-aea1-fe98bf0edc39.webp', 'foto', 'Kondisi Jalan di Somba Opu', NULL, NULL, 'Kondisi Jalan di Somba Opu', 'petugasgowa@siaga.id', '5 hours 21 minutes 49.178774 seconds', '5 hours 21 minutes 49.178774 seconds'),
  ('[Simulasi] Longsor di jalur Sabbang – Rongkong', 'dokumentasi/4d9952f3-d215-4323-87ac-44ea38623b7e.jpg', 'foto', 'Longsor di Sabbang – Rongkong', NULL, NULL, 'Longsor di Sabbang – Rongkong', 'admin@siaga.id', '24 hours 35 minutes 54.486028 seconds', '24 hours 35 minutes 54.486028 seconds'),
  ('[Simulasi] Genangan banjir di Kecamatan Pallangga', 'dokumentasi/c57bf83f-5602-4a1e-b473-5ac0b886bdaa.jpg', NULL, NULL, 'logistik', 'Memberikan kebutuhan pokok', NULL, 'petugasgowa@siaga.id', '11 hours 20 minutes 55.267017 seconds', '11 hours 23 minutes 11.202405 seconds'),
  ('[Simulasi] Banjir di Kecamatan Turikale', 'dokumentasi/4d0346aa-9e89-4f50-92e5-c764c91d8200.jpg', NULL, NULL, 'pengungsian', 'Pemberian fasilitas kepada warga pengungsian', NULL, 'petugasmaros@siaga.id', '22 hours 45 minutes 55.267017 seconds', '22 hours 47 minutes 56.386446 seconds'),
  ('[Simulasi] Banjir di Kelurahan Antang, Manggala', 'dokumentasi/a70cc0d3-af73-47f2-8d2d-78417c3ee935.jpg', NULL, NULL, 'kesehatan', 'Pengiriman bantuan kesehatan kepada yang terdampak', NULL, 'petugasmakassar@siaga.id', '16 hours 49 minutes 55.267017 seconds', '16 hours 51 minutes 36.574635 seconds'),
  ('[Simulasi] Longsor di jalan poros Baraka', 'dokumentasi/1b759dd9-35e1-44df-9368-b282c6b3c56f.jpg', 'kondisi', 'Jalan semakin tertutup dan akses penyaluran bantuan terhambat', NULL, NULL, NULL, 'petugasenrekang@siaga.id', '60 hours 56 minutes 57.242522 seconds', '60 hours 56 minutes 57.242522 seconds'),
  ('[Simulasi] Longsor di lereng Makale', 'dokumentasi/36665217-9d12-43fc-9e8a-ea713ec9fe5b.jpg', NULL, NULL, 'perbaikan_darurat', 'Perbaikan jalan akibat longsor', NULL, 'petugastoraja@siaga.id', '19 hours 0 minutes 55.267017 seconds', '19 hours 2 minutes 21.910462 seconds')
) AS v(judul, file_path, riwayat_jenis, riwayat_ket, penanganan_jenis, penanganan_uraian, keterangan, email, waktu, dibuat)
JOIN kejadian k ON k.judul = v.judul AND k.is_simulasi = TRUE
JOIN users u ON u.email = v.email
WHERE (SELECT kejadian_baru FROM seed_status)
  AND NOT EXISTS (SELECT 1 FROM dokumentasi d WHERE d.file_path = v.file_path);

-- peringatan yang masa berlakunya sudah lewat ditandai berakhir (sama seperti yang dilakukan aplikasi)
UPDATE peringatan SET status = 'berakhir'
WHERE status = 'aktif' AND berlaku_sampai IS NOT NULL AND berlaku_sampai < NOW();

COMMIT;