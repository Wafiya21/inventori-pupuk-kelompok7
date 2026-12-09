
-- =========================================
-- DATA SIMULASI INVENTORI PUPUK
-- KELOMPOK 7
-- =========================================

-- 1. DATA DISTRIBUTOR
INSERT INTO distributor
(nama_distributor, alamat, no_telepon)
VALUES
('PT Pupuk Sejahtera', 'Jember, Jawa Timur', '081234567801');

-- 2. DATA GUDANG
INSERT INTO gudang
(nama_gudang, alamat)
VALUES
('Gudang Utama Jember', 'Kecamatan Sumbersari, Jember');

-- 3. DATA KIOS
INSERT INTO kios
(nama_kios, alamat, no_telepon)
VALUES
('Kios Tani Makmur', 'Kecamatan Pakusari, Jember', '081234567802'),
('Kios Tani Sejahtera', 'Kecamatan Mayang, Jember', '081234567803');

-- 4. DATA PETANI
INSERT INTO petani
(nama_petani, alamat, no_telepon, nomor_identitas)
VALUES
('Budi Santoso', 'Desa Pakel, Jember', '081234567804', 'PETANI001'),
('Siti Aminah', 'Desa Pakel, Jember', '081234567805', 'PETANI002'),
('Andi Wijaya', 'Desa Mayang, Jember', '081234567806', 'PETANI003');

-- 5. DATA PRODUK PUPUK
INSERT INTO produk_pupuk
(nama_produk, jenis_pupuk, satuan)
VALUES
('Pupuk Urea', 'Urea', 'kg'),
('Pupuk NPK Phonska', 'NPK', 'kg');

-- 6. STOK PUPUK DI GUDANG DAN KIOS
-- Gudang Utama: 1.000 kg Urea dan 800 kg NPK
INSERT INTO stok_pupuk
(id_produk, id_gudang, id_kios, jumlah_stok)
VALUES
(1, 1, NULL, 1000),
(2, 1, NULL, 800);

-- Kios Tani Makmur
INSERT INTO stok_pupuk
(id_produk, id_gudang, id_kios, jumlah_stok)
VALUES
(1, NULL, 1, 200),
(2, NULL, 1, 150);

-- Kios Tani Sejahtera
INSERT INTO stok_pupuk
(id_produk, id_gudang, id_kios, jumlah_stok)
VALUES
(1, NULL, 2, 180),
(2, NULL, 2, 120);

-- 7. ALOKASI PUPUK PETANI
INSERT INTO alokasi_pupuk
(id_petani, id_kios, id_produk, jumlah_alokasi, jumlah_terpakai)
VALUES
(1, 1, 1, 100, 0),
(1, 1, 2, 100, 0),
(2, 1, 1, 80, 0),
(2, 1, 2, 80, 0),
(3, 2, 1, 120, 0),
(3, 2, 2, 100, 0);

-- 8. RIWAYAT PENERIMAAN PUPUK
INSERT INTO penerimaan_pupuk
(id_distributor, id_gudang, keterangan)
VALUES
(1, 1, 'Penerimaan awal pupuk dari distributor');

INSERT INTO detail_penerimaan
(id_penerimaan, id_produk, jumlah)
VALUES
(1, 1, 1000),
(1, 2, 800);
