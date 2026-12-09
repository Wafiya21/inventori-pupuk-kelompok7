
-- =========================================
-- TABEL PENERIMAAN PUPUK DARI DISTRIBUTOR
-- =========================================

CREATE TABLE penerimaan_pupuk (
    id_penerimaan SERIAL PRIMARY KEY,
    id_distributor INT NOT NULL
        REFERENCES distributor(id_distributor),
    id_gudang INT NOT NULL
        REFERENCES gudang(id_gudang),
    tanggal_penerimaan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    keterangan TEXT
);

CREATE TABLE detail_penerimaan (
    id_detail_penerimaan SERIAL PRIMARY KEY,
    id_penerimaan INT NOT NULL
        REFERENCES penerimaan_pupuk(id_penerimaan),
    id_produk INT NOT NULL
        REFERENCES produk_pupuk(id_produk),
    jumlah INT NOT NULL CHECK (jumlah > 0)
);

-- =========================================
-- TABEL RIWAYAT PERPINDAHAN STOK
-- =========================================

CREATE TABLE perpindahan_stok (
    id_perpindahan SERIAL PRIMARY KEY,
    id_produk INT NOT NULL REFERENCES produk_pupuk(id_produk),

    id_gudang_asal INT REFERENCES gudang(id_gudang),
    id_kios_asal INT REFERENCES kios(id_kios),

    id_gudang_tujuan INT REFERENCES gudang(id_gudang),
    id_kios_tujuan INT REFERENCES kios(id_kios),

    jumlah INT NOT NULL CHECK (jumlah > 0),
    tanggal_perpindahan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    keterangan TEXT,

    CHECK (
        (id_gudang_asal IS NOT NULL AND id_kios_asal IS NULL)
        OR
        (id_gudang_asal IS NULL AND id_kios_asal IS NOT NULL)
    ),

    CHECK (
        (id_gudang_tujuan IS NOT NULL AND id_kios_tujuan IS NULL)
        OR
        (id_gudang_tujuan IS NULL AND id_kios_tujuan IS NOT NULL)
    ),

    CHECK (
        NOT (
            id_gudang_asal IS NOT NULL
            AND id_gudang_tujuan IS NOT NULL
            AND id_gudang_asal = id_gudang_tujuan
        )
    ),

    CHECK (
        NOT (
            id_kios_asal IS NOT NULL
            AND id_kios_tujuan IS NOT NULL
            AND id_kios_asal = id_kios_tujuan
        )
    )
);
