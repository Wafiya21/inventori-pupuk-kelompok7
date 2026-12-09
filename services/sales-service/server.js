
const http = require("http");
const path = require("path");
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const pool = require("./db");

const {
    connectRabbitMQ,
    publishEvent
} = require("./rabbitmq");

// ======================================
// 1. KONFIGURASI GRPC
// ======================================

const PROTO_PATH = path.resolve(
    __dirname,
    "../../shared/allocation.proto"
);

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: false,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const allocationProto =
    grpc.loadPackageDefinition(packageDefinition).allocation;

const allocationClient = new allocationProto.AllocationService(
    "localhost:50051",
    grpc.credentials.createInsecure()
);

// ======================================
// 2. FUNGSI VALIDASI GRPC
// ======================================

function validateAllocation(data) {
    return new Promise((resolve, reject) => {
        allocationClient.validateAllocation(
            {
                idPetani: data.id_petani,
                idKios: data.id_kios,
                idProduk: data.id_produk,
                jumlahPembelian: data.jumlah
            },
            (error, response) => {
                if (error) {
                    return reject(error);
                }

                resolve(response);
            }
        );
    });
}

// ======================================
// FUNGSI MEMBACA REQUEST JSON
// ======================================

function readRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch {
                reject(new Error("Format JSON tidak valid."));
            }
        });

        req.on("error", reject);
    });
}

// ======================================
// 3. SERVER HTTP SALES SERVICE
// ======================================


const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");



    // GET DASHBOARD
    if (req.method === "GET" && req.url === "/dashboard") {
        (async () => {
            try {
                const [
                    stockResult,
                    productResult,
                    warehouseResult,
                    kioskResult,
                    detailStockResult
                ] = await Promise.all([
                    pool.query(`
                        SELECT COALESCE(SUM(jumlah_stok), 0)::int AS total_stok
                        FROM stok_pupuk
                    `),

                    pool.query(`
                        SELECT COUNT(*)::int AS total_produk
                        FROM produk_pupuk
                    `),

                    pool.query(`
                        SELECT COUNT(*)::int AS total_gudang
                        FROM gudang
                    `),

                    pool.query(`
                        SELECT COUNT(*)::int AS total_kios
                        FROM kios
                    `),

                    pool.query(`
                        SELECT
                            pr.nama_produk,
                            COALESCE(g.nama_gudang, k.nama_kios, '-') AS lokasi,
                            sp.jumlah_stok,
                            CASE
                                WHEN sp.jumlah_stok <= 150 THEN 'Terbatas'
                                ELSE 'Tersedia'
                            END AS status
                        FROM stok_pupuk sp
                        JOIN produk_pupuk pr
                            ON sp.id_produk = pr.id_produk
                        LEFT JOIN gudang g
                            ON sp.id_gudang = g.id_gudang
                        LEFT JOIN kios k
                            ON sp.id_kios = k.id_kios
                        ORDER BY pr.nama_produk
                    `)
                ]);

                res.writeHead(200);
                res.end(JSON.stringify({
                    success: true,
                    data: {
                        total_stok: stockResult.rows[0].total_stok,
                        total_produk: productResult.rows[0].total_produk,
                        total_gudang: warehouseResult.rows[0].total_gudang,
                        total_kios: kioskResult.rows[0].total_kios,
                        stok: detailStockResult.rows
                    }
                }));
            } catch (error) {
                console.error("Gagal mengambil dashboard:", error.message);

                res.writeHead(500);
                res.end(JSON.stringify({
                    success: false,
                    message: "Gagal mengambil data dashboard."
                }));
            }
        })();

        return;
    }


    // GET LAPORAN DISTRIBUSI
    if (req.method === "GET" && req.url === "/laporan") {
        (async () => {
            try {
               
const result = await pool.query(`
    SELECT
        t.id_transaksi,
        t.tanggal_transaksi,
        p.nama_petani,
        k.nama_kios,
        pr.nama_produk,
        d.jumlah,
        d.harga_satuan,
        d.subtotal,
        t.total_harga,
        t.status
    FROM transaksi t
    JOIN detail_transaksi d
        ON t.id_transaksi = d.id_transaksi
    JOIN petani p
        ON t.id_petani = p.id_petani
    JOIN kios k
        ON t.id_kios = k.id_kios
    JOIN produk_pupuk pr
        ON d.id_produk = pr.id_produk
    ORDER BY
        t.tanggal_transaksi DESC,
        t.id_transaksi DESC
`);


                res.writeHead(200);
                res.end(JSON.stringify({
                    success: true,
                    data: result.rows
                }));
            } catch (error) {
                console.error("Gagal mengambil laporan:", error.message);

                res.writeHead(500);
                res.end(JSON.stringify({
                    success: false,
                    message: "Gagal mengambil data laporan."
                }));
            }
        })();

        return;
    }


// ======================================
// CRUD DATA PUPUK
// ======================================

const requestUrl = new URL(req.url, "http://localhost");
const productPath = requestUrl.pathname;

  // ======================================
  // CRUD DATA GUDANG
  // ======================================

  const warehousePath = requestUrl.pathname;
  const warehouseIdMatch = warehousePath.match(/^\/gudang\/(\d+)$/);

  // GET DATA GUDANG
  if (req.method === "GET" && warehousePath === "/gudang") {
      (async () => {
          try {
              const result = await pool.query(`
                  SELECT
                      id_gudang AS id,
                      nama_gudang AS name,
                      alamat AS address
                  FROM gudang
                  ORDER BY id_gudang
              `);

              res.writeHead(200);
              res.end(JSON.stringify({
                  success: true,
                  data: result.rows
              }));
          } catch (error) {
              console.error("Gagal mengambil gudang:", error.message);
              res.writeHead(500);
              res.end(JSON.stringify({
                  success: false,
                  message: "Gagal mengambil data gudang."
              }));
          }
      })();

      return;
  }

  // TAMBAH GUDANG
  if (req.method === "POST" && warehousePath === "/gudang") {
      (async () => {
          try {
              const data = await readRequestBody(req);
              const name = String(data.name || "").trim();
              const address = String(data.address || "").trim();

              if (!name || !address) {
                  res.writeHead(400);
                  return res.end(JSON.stringify({
                      success: false,
                      message: "Nama dan alamat wajib diisi."
                  }));
              }

              const result = await pool.query(`
                  INSERT INTO gudang (nama_gudang, alamat)
                  VALUES ($1, $2)
                  RETURNING
                      id_gudang AS id,
                      nama_gudang AS name,
                      alamat AS address
              `, [name, address]);

              res.writeHead(201);
              res.end(JSON.stringify({
                  success: true,
                  message: "Gudang berhasil ditambahkan.",
                  data: result.rows[0]
              }));
          } catch (error) {
              console.error("Gagal menambah gudang:", error.message);
              res.writeHead(500);
              res.end(JSON.stringify({
                  success: false,
                  message: "Gagal menambahkan data gudang."
              }));
          }
      })();

      return;
  }

  // EDIT GUDANG
  if (req.method === "PUT" && warehouseIdMatch) {
      (async () => {
          try {
              const id = Number(warehouseIdMatch[1]);
              const data = await readRequestBody(req);

              const result = await pool.query(`
                  UPDATE gudang
                  SET nama_gudang = $1, alamat = $2
                  WHERE id_gudang = $3
                  RETURNING
                      id_gudang AS id,
                      nama_gudang AS name,
                      alamat AS address
              `, [data.name, data.address, id]);

              if (result.rows.length === 0) {
                  res.writeHead(404);
                  return res.end(JSON.stringify({
                      success: false,
                      message: "Gudang tidak ditemukan."
                  }));
              }

              res.writeHead(200);
              res.end(JSON.stringify({
                  success: true,
                  message: "Gudang berhasil diperbarui.",
                  data: result.rows[0]
              }));
          } catch (error) {
              console.error("Gagal mengedit gudang:", error.message);
              res.writeHead(500);
              res.end(JSON.stringify({
                  success: false,
                  message: "Gagal memperbarui data gudang."
              }));
          }
      })();

      return;
  }

  // HAPUS GUDANG
  if (req.method === "DELETE" && warehouseIdMatch) {
      (async () => {
          try {
              const id = Number(warehouseIdMatch[1]);

              await pool.query(`
                  DELETE FROM gudang
                  WHERE id_gudang = $1
              `, [id]);

              res.writeHead(200);
              res.end(JSON.stringify({
                  success: true,
                  message: "Gudang berhasil dihapus."
              }));
          } catch (error) {
              console.error("Gagal menghapus gudang:", error.message);
              res.writeHead(error.code === "23503" ? 409 : 500);
              res.end(JSON.stringify({
                  success: false,
                  message: error.code === "23503"
                      ? "Gudang masih digunakan oleh data lain."
                      : "Gagal menghapus gudang."
              }));
          }
      })();

      return;
  }


// ======================================
// CRUD DATA KIOS
// ======================================

const kioskPath = requestUrl.pathname;
const kioskIdMatch = kioskPath.match(/^\/kios\/(\d+)$/);

// GET DATA KIOS
if (req.method === "GET" && kioskPath === "/kios") {
    (async () => {
        try {
            const result = await pool.query(`
                SELECT
                    id_kios AS id,
                    nama_kios AS name,
                    alamat AS address,
                    no_telepon AS phone
                FROM kios
                ORDER BY id_kios
            `);

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: result.rows
            }));
        } catch (error) {
            console.error("Gagal mengambil data kios:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal mengambil data kios."
            }));
        }
    })();

    return;
}

// TAMBAH DATA KIOS
if (req.method === "POST" && kioskPath === "/kios") {
    (async () => {
        try {
            const data = await readRequestBody(req);

            const name = String(data.name || "").trim();
            const address = String(data.address || "").trim();
            const phone = String(data.phone || "").trim();

            if (!name || !address || !phone) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Nama, alamat, dan nomor telepon wajib diisi."
                }));
            }

            const result = await pool.query(`
                INSERT INTO kios (nama_kios, alamat, no_telepon)
                VALUES ($1, $2, $3)
                RETURNING
                    id_kios AS id,
                    nama_kios AS name,
                    alamat AS address,
                    no_telepon AS phone
            `, [name, address, phone]);

            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: "Data kios berhasil ditambahkan.",
                data: result.rows[0]
            }));
        } catch (error) {
            console.error("Gagal menambahkan kios:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal menambahkan data kios."
            }));
        }
    })();

    return;
}

// EDIT DATA KIOS
if (req.method === "PUT" && kioskIdMatch) {
    (async () => {
        try {
            const id = Number(kioskIdMatch[1]);
            const data = await readRequestBody(req);

            const name = String(data.name || "").trim();
            const address = String(data.address || "").trim();
            const phone = String(data.phone || "").trim();

            if (!name || !address || !phone) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Nama, alamat, dan nomor telepon wajib diisi."
                }));
            }

            const result = await pool.query(`
                UPDATE kios
                SET nama_kios = $1,
                    alamat = $2,
                    no_telepon = $3
                WHERE id_kios = $4
                RETURNING
                    id_kios AS id,
                    nama_kios AS name,
                    alamat AS address,
                    no_telepon AS phone
            `, [name, address, phone, id]);

            if (result.rows.length === 0) {
                res.writeHead(404);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data kios tidak ditemukan."
                }));
            }

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: "Data kios berhasil diperbarui.",
                data: result.rows[0]
            }));
        } catch (error) {
            console.error("Gagal mengedit kios:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal memperbarui data kios."
            }));
        }
    })();

    return;
}

// HAPUS DATA KIOS
if (req.method === "DELETE" && kioskIdMatch) {
    (async () => {
        try {
            const id = Number(kioskIdMatch[1]);

            const result = await pool.query(`
                DELETE FROM kios
                WHERE id_kios = $1
                RETURNING id_kios
            `, [id]);

            if (result.rows.length === 0) {
                res.writeHead(404);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data kios tidak ditemukan."
                }));
            }

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: "Data kios berhasil dihapus."
            }));
        } catch (error) {
            console.error("Gagal menghapus kios:", error.message);
            res.writeHead(error.code === "23503" ? 409 : 500);
            res.end(JSON.stringify({
                success: false,
                message: error.code === "23503"
                    ? "Kios tidak dapat dihapus karena masih digunakan oleh data lain."
                    : "Gagal menghapus data kios."
            }));
        }
    })();

    return;
}


// ======================================
// DATA PETANI UNTUK PILIHAN ALOKASI
// ======================================

if (req.method === "GET" && requestUrl.pathname === "/petani") {
    (async () => {
        try {
            const result = await pool.query(`
                SELECT
                    id_petani AS id,
                    nama_petani AS name
                FROM petani
                ORDER BY id_petani
            `);

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: result.rows
            }));
        } catch (error) {
            console.error("Gagal mengambil data petani:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal mengambil data petani."
            }));
        }
    })();

    return;
}

// ======================================
// CRUD DATA ALOKASI PUPUK
// ======================================

const allocationPath = requestUrl.pathname;
const allocationIdMatch = allocationPath.match(/^\/alokasi\/(\d+)$/);

// GET DATA ALOKASI
if (req.method === "GET" && allocationPath === "/alokasi") {
    (async () => {
        try {
            const result = await pool.query(`
                SELECT
                    a.id_alokasi AS id,
                    a.id_petani,
                    a.id_kios,
                    a.id_produk,
                    p.nama_petani AS farmer,
                    k.nama_kios AS kiosk,
                    pr.nama_produk AS fertilizer,
                    a.jumlah_alokasi AS allocated,
                    a.jumlah_terpakai AS used
                FROM alokasi_pupuk a
                JOIN petani p
                    ON a.id_petani = p.id_petani
                JOIN kios k
                    ON a.id_kios = k.id_kios
                JOIN produk_pupuk pr
                    ON a.id_produk = pr.id_produk
                ORDER BY a.id_alokasi
            `);

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: result.rows
            }));
        } catch (error) {
            console.error("Gagal mengambil alokasi:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal mengambil data alokasi."
            }));
        }
    })();

    return;
}

// TAMBAH DATA ALOKASI
if (req.method === "POST" && allocationPath === "/alokasi") {
    (async () => {
        try {
            const data = await readRequestBody(req);

            const idPetani = Number(data.id_petani);
            const idKios = Number(data.id_kios);
            const idProduk = Number(data.id_produk);
            const jumlah = Number(data.jumlah_alokasi);

            if (
                !Number.isInteger(idPetani) || idPetani <= 0 ||
                !Number.isInteger(idKios) || idKios <= 0 ||
                !Number.isInteger(idProduk) || idProduk <= 0 ||
                !Number.isInteger(jumlah) || jumlah <= 0
            ) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data alokasi tidak valid."
                }));
            }

            const result = await pool.query(`
                INSERT INTO alokasi_pupuk
                    (id_petani, id_kios, id_produk, jumlah_alokasi)
                VALUES ($1, $2, $3, $4)
                RETURNING id_alokasi
            `, [idPetani, idKios, idProduk, jumlah]);

            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: "Alokasi pupuk berhasil ditambahkan.",
                data: {
                    id: result.rows[0].id_alokasi
                }
            }));
        } catch (error) {
            console.error("Gagal menambah alokasi:", error.message);
            res.writeHead(error.code === "23503" ? 400 : 500);
            res.end(JSON.stringify({
                success: false,
                message: error.code === "23503"
                    ? "Petani, kios, atau produk tidak ditemukan."
                    : "Gagal menambahkan alokasi pupuk."
            }));
        }
    })();

    return;
}

// EDIT DATA ALOKASI
if (req.method === "PUT" && allocationIdMatch) {
    (async () => {
        try {
            const id = Number(allocationIdMatch[1]);
            const data = await readRequestBody(req);

            const idPetani = Number(data.id_petani);
            const idKios = Number(data.id_kios);
            const idProduk = Number(data.id_produk);
            const jumlah = Number(data.jumlah_alokasi);

            if (
                !Number.isInteger(idPetani) || idPetani <= 0 ||
                !Number.isInteger(idKios) || idKios <= 0 ||
                !Number.isInteger(idProduk) || idProduk <= 0 ||
                !Number.isInteger(jumlah) || jumlah <= 0
            ) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data alokasi tidak valid."
                }));
            }

            const result = await pool.query(`
                UPDATE alokasi_pupuk
                SET id_petani = $1,
                    id_kios = $2,
                    id_produk = $3,
                    jumlah_alokasi = $4
                WHERE id_alokasi = $5
                  AND jumlah_terpakai <= $4
                RETURNING id_alokasi
            `, [idPetani, idKios, idProduk, jumlah, id]);

            if (result.rows.length === 0) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Alokasi tidak ditemukan atau jumlah alokasi lebih kecil dari jumlah yang sudah terpakai."
                }));
            }

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: "Data alokasi berhasil diperbarui."
            }));
        } catch (error) {
            console.error("Gagal mengedit alokasi:", error.message);
            res.writeHead(error.code === "23503" ? 400 : 500);
            res.end(JSON.stringify({
                success: false,
                message: error.code === "23503"
                    ? "Petani, kios, atau produk tidak ditemukan."
                    : "Gagal memperbarui data alokasi."
            }));
        }
    })();

    return;
}

// HAPUS DATA ALOKASI
if (req.method === "DELETE" && allocationIdMatch) {
    (async () => {
        try {
            const id = Number(allocationIdMatch[1]);

            const result = await pool.query(`
                DELETE FROM alokasi_pupuk
                WHERE id_alokasi = $1
                RETURNING id_alokasi
            `, [id]);

            if (result.rows.length === 0) {
                res.writeHead(404);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data alokasi tidak ditemukan."
                }));
            }

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: "Data alokasi berhasil dihapus."
            }));
        } catch (error) {
            console.error("Gagal menghapus alokasi:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal menghapus data alokasi."
            }));
        }
    })();

    return;
}

// ======================================
// PENERIMAAN PUPUK DARI DISTRIBUTOR
// ======================================

const receptionPath = requestUrl.pathname;

// GET DATA DISTRIBUTOR UNTUK PILIHAN FORM
if (req.method === "GET" && receptionPath === "/distributor") {
    (async () => {
        try {
            const result = await pool.query(`
                SELECT
                    id_distributor AS id,
                    nama_distributor AS name
                FROM distributor
                ORDER BY id_distributor
            `);

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: result.rows
            }));
        } catch (error) {
            console.error("Gagal mengambil distributor:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal mengambil data distributor."
            }));
        }
    })();

    return;
}

// GET RIWAYAT PENERIMAAN PUPUK
if (req.method === "GET" && receptionPath === "/penerimaan") {
    (async () => {
        try {
            const result = await pool.query(`
                SELECT
                    pp.id_penerimaan,
                    pp.tanggal_penerimaan,
                    pp.keterangan,
                    d.nama_distributor,
                    g.nama_gudang,
                    dp.id_produk,
                    pr.nama_produk,
                    dp.jumlah
                FROM penerimaan_pupuk pp
                JOIN distributor d
                    ON pp.id_distributor = d.id_distributor
                JOIN gudang g
                    ON pp.id_gudang = g.id_gudang
                JOIN detail_penerimaan dp
                    ON pp.id_penerimaan = dp.id_penerimaan
                JOIN produk_pupuk pr
                    ON dp.id_produk = pr.id_produk
                ORDER BY
                    pp.tanggal_penerimaan DESC,
                    pp.id_penerimaan DESC
            `);

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: result.rows
            }));
        } catch (error) {
            console.error("Gagal mengambil penerimaan:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal mengambil riwayat penerimaan pupuk."
            }));
        }
    })();

    return;
}

// TAMBAH PENERIMAAN PUPUK
if (req.method === "POST" && receptionPath === "/penerimaan") {
    (async () => {
        let conn;

        try {
            const data = await readRequestBody(req);

            const idDistributor = Number(data.id_distributor);
            const idGudang = Number(data.id_gudang);
            const items = data.items;

            if (
                !Number.isInteger(idDistributor) || idDistributor <= 0 ||
                !Number.isInteger(idGudang) || idGudang <= 0 ||
                !Array.isArray(items) ||
                items.length === 0
            ) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Distributor, gudang, dan minimal satu produk wajib diisi."
                }));
            }

            for (const item of items) {
                const idProduk = Number(item.id_produk);
                const jumlah = Number(item.jumlah);

                if (
                    !Number.isInteger(idProduk) || idProduk <= 0 ||
                    !Number.isInteger(jumlah) || jumlah <= 0
                ) {
                    res.writeHead(400);
                    return res.end(JSON.stringify({
                        success: false,
                        message: "Produk dan jumlah penerimaan harus berupa bilangan bulat positif."
                    }));
                }
            }

            conn = await pool.connect();
            await conn.query("BEGIN");

            // Simpan data utama penerimaan
            const receptionResult = await conn.query(`
                INSERT INTO penerimaan_pupuk
                    (id_distributor, id_gudang, keterangan)
                VALUES ($1, $2, $3)
                RETURNING id_penerimaan, tanggal_penerimaan
            `, [
                idDistributor,
                idGudang,
                String(data.keterangan || "").trim() || null
            ]);

            const reception = receptionResult.rows[0];

            // Simpan detail dan tambahkan stok gudang
            for (const item of items) {
                const idProduk = Number(item.id_produk);
                const jumlah = Number(item.jumlah);

                await conn.query(`
                    INSERT INTO detail_penerimaan
                        (id_penerimaan, id_produk, jumlah)
                    VALUES ($1, $2, $3)
                `, [
                    reception.id_penerimaan,
                    idProduk,
                    jumlah
                ]);

                // Kunci proses untuk kombinasi gudang dan produk
                await conn.query(
                    `SELECT pg_advisory_xact_lock($1, $2)`,
                    [idGudang, idProduk]
                );

                const stockResult = await conn.query(`
                    SELECT id_stok
                    FROM stok_pupuk
                    WHERE id_gudang = $1
                      AND id_produk = $2
                    FOR UPDATE
                `, [idGudang, idProduk]);

                if (stockResult.rows.length > 0) {
                    await conn.query(`
                        UPDATE stok_pupuk
                        SET jumlah_stok = jumlah_stok + $1
                        WHERE id_stok = $2
                    `, [
                        jumlah,
                        stockResult.rows[0].id_stok
                    ]);
                } else {
                    await conn.query(`
                        INSERT INTO stok_pupuk
                            (id_produk, id_gudang, id_kios, jumlah_stok)
                        VALUES ($1, $2, NULL, $3)
                    `, [
                        idProduk,
                        idGudang,
                        jumlah
                    ]);
                }
            }

            await conn.query("COMMIT");

            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: "Penerimaan pupuk berhasil disimpan dan stok gudang diperbarui.",
                data: {
                    id_penerimaan: reception.id_penerimaan,
                    tanggal_penerimaan: reception.tanggal_penerimaan,
                    id_distributor: idDistributor,
                    id_gudang: idGudang,
                    items
                }
            }));

        } catch (error) {
            if (conn) {
                await conn.query("ROLLBACK").catch(console.error);
            }

            console.error("Gagal menyimpan penerimaan:", error.message);

            res.writeHead(
                error.code === "23503" ? 400 : 500
            );
            res.end(JSON.stringify({
                success: false,
                message: error.code === "23503"
                    ? "Distributor, gudang, atau produk tidak ditemukan."
                    : "Gagal menyimpan penerimaan pupuk."
            }));
        } finally {
            if (conn) {
                conn.release();
            }
        }
    })();

    return;
}


// ======================================
// PEMINDAHAN STOK GUDANG DAN KIOS
// ======================================

// GET RIWAYAT PEMINDAHAN STOK
if (req.method === "GET" && requestUrl.pathname === "/perpindahan") {
    (async () => {
        try {
            const result = await pool.query(`
                SELECT
                    ps.id_perpindahan,
                    ps.tanggal_perpindahan,
                    ps.jumlah,
                    ps.keterangan,
                    pr.nama_produk,
                    COALESCE(ga.nama_gudang, ka.nama_kios) AS lokasi_asal,
                    COALESCE(gt.nama_gudang, kt.nama_kios) AS lokasi_tujuan
                FROM perpindahan_stok ps
                JOIN produk_pupuk pr
                    ON ps.id_produk = pr.id_produk
                LEFT JOIN gudang ga
                    ON ps.id_gudang_asal = ga.id_gudang
                LEFT JOIN kios ka
                    ON ps.id_kios_asal = ka.id_kios
                LEFT JOIN gudang gt
                    ON ps.id_gudang_tujuan = gt.id_gudang
                LEFT JOIN kios kt
                    ON ps.id_kios_tujuan = kt.id_kios
                ORDER BY
                    ps.tanggal_perpindahan DESC,
                    ps.id_perpindahan DESC
            `);

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: result.rows
            }));
        } catch (error) {
            console.error("Gagal mengambil riwayat pemindahan:", error.message);

            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal mengambil riwayat pemindahan stok."
            }));
        }
    })();

    return;
}

// TAMBAH PEMINDAHAN STOK
if (req.method === "POST" && requestUrl.pathname === "/perpindahan") {
    (async () => {
        let conn;

        try {
            const data = await readRequestBody(req);

            const idProduk = Number(data.id_produk);
            const jumlah = Number(data.jumlah);

            const idGudangAsal = data.id_gudang_asal
                ? Number(data.id_gudang_asal)
                : null;

            const idKiosAsal = data.id_kios_asal
                ? Number(data.id_kios_asal)
                : null;

            const idGudangTujuan = data.id_gudang_tujuan
                ? Number(data.id_gudang_tujuan)
                : null;

            const idKiosTujuan = data.id_kios_tujuan
                ? Number(data.id_kios_tujuan)
                : null;

            const asalValid =
                (idGudangAsal !== null && Number.isInteger(idGudangAsal) && idGudangAsal > 0 && idKiosAsal === null) ||
                (idKiosAsal !== null && Number.isInteger(idKiosAsal) && idKiosAsal > 0 && idGudangAsal === null);

            const tujuanValid =
                (idGudangTujuan !== null && Number.isInteger(idGudangTujuan) && idGudangTujuan > 0 && idKiosTujuan === null) ||
                (idKiosTujuan !== null && Number.isInteger(idKiosTujuan) && idKiosTujuan > 0 && idGudangTujuan === null);

            if (
                !Number.isInteger(idProduk) || idProduk <= 0 ||
                !Number.isInteger(jumlah) || jumlah <= 0 ||
                !asalValid ||
                !tujuanValid
            ) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Produk, lokasi asal, lokasi tujuan, dan jumlah harus diisi dengan benar."
                }));
            }

            // Lokasi asal dan tujuan tidak boleh sama
            if (
                (idGudangAsal !== null && idGudangAsal === idGudangTujuan) ||
                (idKiosAsal !== null && idKiosAsal === idKiosTujuan)
            ) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Lokasi asal dan tujuan tidak boleh sama."
                }));
            }

            conn = await pool.connect();
            await conn.query("BEGIN");

            // Kunci lokasi agar pemindahan bersamaan tetap aman.
            // Gudang menggunakan ID positif, kios menggunakan ID negatif.
            const asalKey = idGudangAsal !== null
                ? idGudangAsal
                : -idKiosAsal;

            const tujuanKey = idGudangTujuan !== null
                ? idGudangTujuan
                : -idKiosTujuan;

            const lockKeys = [...new Set([asalKey, tujuanKey])].sort(
                (a, b) => a - b
            );

            for (const locationKey of lockKeys) {
                await conn.query(
                    "SELECT pg_advisory_xact_lock($1, $2)",
                    [locationKey, idProduk]
                );
            }

            // Periksa stok di lokasi asal dan kunci barisnya.
            const sourceResult = await conn.query(`
                SELECT id_stok, jumlah_stok
                FROM stok_pupuk
                WHERE id_produk = $1
                  AND (
                    (id_gudang = $2 AND $2 IS NOT NULL)
                    OR
                    (id_kios = $3 AND $3 IS NOT NULL)
                  )
                FOR UPDATE
            `, [idProduk, idGudangAsal, idKiosAsal]);

            if (sourceResult.rows.length === 0) {
                const error = new Error("Stok di lokasi asal tidak ditemukan.");
                error.statusCode = 400;
                throw error;
            }

            const sourceStock = sourceResult.rows[0];

            if (sourceStock.jumlah_stok < jumlah) {
                const error = new Error("Stok di lokasi asal tidak mencukupi.");
                error.statusCode = 400;
                throw error;
            }

            // Kurangi stok di lokasi asal.
            await conn.query(`
                UPDATE stok_pupuk
                SET jumlah_stok = jumlah_stok - $1
                WHERE id_stok = $2
            `, [jumlah, sourceStock.id_stok]);

            // Periksa apakah stok tujuan sudah tersedia.
            const destinationResult = await conn.query(`
                SELECT id_stok
                FROM stok_pupuk
                WHERE id_produk = $1
                  AND (
                    (id_gudang = $2 AND $2 IS NOT NULL)
                    OR
                    (id_kios = $3 AND $3 IS NOT NULL)
                  )
                FOR UPDATE
            `, [idProduk, idGudangTujuan, idKiosTujuan]);

            if (destinationResult.rows.length > 0) {
                // Jika sudah ada, tambahkan stok.
                await conn.query(`
                    UPDATE stok_pupuk
                    SET jumlah_stok = jumlah_stok + $1
                    WHERE id_stok = $2
                `, [jumlah, destinationResult.rows[0].id_stok]);
            } else {
                // Jika belum ada, buat data stok baru.
                await conn.query(`
                    INSERT INTO stok_pupuk (
                        id_produk,
                        id_gudang,
                        id_kios,
                        jumlah_stok
                    )
                    VALUES ($1, $2, $3, $4)
                `, [
                    idProduk,
                    idGudangTujuan,
                    idKiosTujuan,
                    jumlah
                ]);
            }

            // Simpan riwayat pemindahan.
            const movementResult = await conn.query(`
                INSERT INTO perpindahan_stok (
                    id_produk,
                    id_gudang_asal,
                    id_kios_asal,
                    id_gudang_tujuan,
                    id_kios_tujuan,
                    jumlah,
                    keterangan
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING id_perpindahan, tanggal_perpindahan
            `, [
                idProduk,
                idGudangAsal,
                idKiosAsal,
                idGudangTujuan,
                idKiosTujuan,
                jumlah,
                String(data.keterangan || "").trim() || null
            ]);

            await conn.query("COMMIT");

            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: "Pemindahan stok berhasil disimpan.",
                data: {
                    id_perpindahan: movementResult.rows[0].id_perpindahan,
                    tanggal_perpindahan: movementResult.rows[0].tanggal_perpindahan,
                    id_produk: idProduk,
                    jumlah,
                    lokasi_asal: {
                        id_gudang: idGudangAsal,
                        id_kios: idKiosAsal
                    },
                    lokasi_tujuan: {
                        id_gudang: idGudangTujuan,
                        id_kios: idKiosTujuan
                    }
                }
            }));

        } catch (error) {
            if (conn) {
                await conn.query("ROLLBACK").catch(console.error);
            }

            console.error("Pemindahan stok gagal:", error.message);

            res.writeHead(error.statusCode || (error.code === "23503" ? 400 : 500));
            res.end(JSON.stringify({
                success: false,
                message: error.message || "Gagal memproses pemindahan stok."
            }));
        } finally {
            if (conn) {
                conn.release();
            }
        }
    })();

    return;
}

// GET DATA PUPUK
if (req.method === "GET" && productPath === "/produk") {
    (async () => {
        try {
            const result = await pool.query(`
                SELECT
                    pr.id_produk,
                    pr.nama_produk,
                    pr.jenis_pupuk,
                    pr.satuan,
                    COALESCE(SUM(sp.jumlah_stok), 0)::int AS total_stok
                FROM produk_pupuk pr
                LEFT JOIN stok_pupuk sp
                    ON pr.id_produk = sp.id_produk
                GROUP BY
                    pr.id_produk,
                    pr.nama_produk,
                    pr.jenis_pupuk,
                    pr.satuan
                ORDER BY pr.id_produk
            `);

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: result.rows.map(item => ({
                    id: item.id_produk,
                    name: item.nama_produk,
                    type: item.jenis_pupuk,
                    stock: item.total_stok,
                    unit: item.satuan
                }))
            }));

        } catch (error) {
            console.error("Gagal mengambil data pupuk:", error.message);
            res.writeHead(500);
            res.end(JSON.stringify({
                success: false,
                message: "Gagal mengambil data pupuk."
            }));
        }
    })();

    return;
}

// TAMBAH DATA PUPUK
if (req.method === "POST" && productPath === "/produk") {
    (async () => {
        try {
            const data = await readRequestBody(req);

            const nama_produk = String(data.name ?? data.nama_produk ?? "").trim();
            const jenis_pupuk = String(data.type ?? data.jenis_pupuk ?? "").trim();
            const satuan = String(data.unit ?? data.satuan ?? "kg").trim();

            if (!nama_produk || !jenis_pupuk || !satuan) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Nama, jenis, dan satuan pupuk wajib diisi."
                }));
            }

            const result = await pool.query(
                `INSERT INTO produk_pupuk
                 (nama_produk, jenis_pupuk, satuan)
                 VALUES ($1, $2, $3)
                 RETURNING id_produk, nama_produk, jenis_pupuk, satuan`,
                [nama_produk, jenis_pupuk, satuan]
            );

            const item = result.rows[0];

            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: "Data pupuk berhasil ditambahkan.",
                data: {
                    id: item.id_produk,
                    name: item.nama_produk,
                    type: item.jenis_pupuk,
                    stock: 0,
                    unit: item.satuan
                }
            }));

        } catch (error) {
            console.error("Gagal menambahkan data pupuk:", error.message);

            res.writeHead(error.code === "23505" ? 409 : 500);
            res.end(JSON.stringify({
                success: false,
                message: error.code === "23505"
                    ? "Data pupuk dengan nama tersebut sudah ada."
                    : "Gagal menambahkan data pupuk."
            }));
        }
    })();

    return;
}

// POLA URL UNTUK EDIT DAN HAPUS
const productIdMatch = productPath.match(/^\/produk\/(\d+)$/);

// EDIT DATA PUPUK
if (req.method === "PUT" && productIdMatch) {
    (async () => {
        try {
            const id = Number(productIdMatch[1]);
            const data = await readRequestBody(req);

            const nama_produk = String(data.name ?? data.nama_produk ?? "").trim();
            const jenis_pupuk = String(data.type ?? data.jenis_pupuk ?? "").trim();
            const satuan = String(data.unit ?? data.satuan ?? "kg").trim();

            if (!Number.isInteger(id) || id <= 0 ||
                !nama_produk || !jenis_pupuk || !satuan) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data pupuk tidak valid."
                }));
            }

            const result = await pool.query(
                `UPDATE produk_pupuk
                 SET nama_produk = $1,
                     jenis_pupuk = $2,
                     satuan = $3
                 WHERE id_produk = $4
                 RETURNING id_produk, nama_produk, jenis_pupuk, satuan`,
                [nama_produk, jenis_pupuk, satuan, id]
            );

            if (result.rows.length === 0) {
                res.writeHead(404);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data pupuk tidak ditemukan."
                }));
            }

            const item = result.rows[0];

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: "Data pupuk berhasil diperbarui.",
                data: {
                    id: item.id_produk,
                    name: item.nama_produk,
                    type: item.jenis_pupuk,
                    unit: item.satuan
                }
            }));

        } catch (error) {
            console.error("Gagal memperbarui data pupuk:", error.message);

            res.writeHead(error.code === "23505" ? 409 : 500);
            res.end(JSON.stringify({
                success: false,
                message: error.code === "23505"
                    ? "Nama pupuk tersebut sudah digunakan."
                    : "Gagal memperbarui data pupuk."
            }));
        }
    })();

    return;
}

// HAPUS DATA PUPUK
if (req.method === "DELETE" && productIdMatch) {
    (async () => {
        try {
            const id = Number(productIdMatch[1]);

            const result = await pool.query(
                `DELETE FROM produk_pupuk
                 WHERE id_produk = $1
                 RETURNING id_produk`,
                [id]
            );

            if (result.rows.length === 0) {
                res.writeHead(404);
                return res.end(JSON.stringify({
                    success: false,
                    message: "Data pupuk tidak ditemukan."
                }));
            }

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: "Data pupuk berhasil dihapus."
            }));

        } catch (error) {
            console.error("Gagal menghapus data pupuk:", error.message);

            res.writeHead(error.code === "23503" ? 409 : 500);
            res.end(JSON.stringify({
                success: false,
                message: error.code === "23503"
                    ? "Data pupuk tidak dapat dihapus karena masih digunakan pada stok, alokasi, atau transaksi."
                    : "Gagal menghapus data pupuk."
            }));
        }
    })();

    return;
}

    if (req.method !== "POST" || req.url !== "/transaksi") {
        res.writeHead(404);
        return res.end(JSON.stringify({
            success: false,
            message: "Endpoint tidak ditemukan."
        }));
    }

    let body = "";


    req.on("data", chunk => {
        body += chunk;
    });

    req.on("end", async () => {
        let data;

        try {
            data = JSON.parse(body);
        } catch {
            res.writeHead(400);
            return res.end(JSON.stringify({
                success: false,
                message: "Format JSON tidak valid."
            }));
        }

        
        // ======================================
        // 4. VALIDASI INPUT
        // ======================================

        const integerFields = [
            "id_petani",
            "id_kios",
            "id_produk",
            "jumlah"
        ];

        const invalidField = integerFields.some(
            field => !Number.isInteger(data[field]) || data[field] <= 0
        );

        if (
            invalidField ||
            typeof data.harga_satuan !== "number" ||
            !Number.isFinite(data.harga_satuan) ||
            data.harga_satuan <= 0
        ) {
            res.writeHead(400);
            return res.end(JSON.stringify({
                success: false,
                message: "Data transaksi tidak valid."
            }));
        }

        let conn;
        let committed = false;

        try {
            // ======================================
            // 5. VALIDASI ALOKASI MELALUI GRPC
            // ======================================

            const validation = await validateAllocation(data);

            if (!validation.valid) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    success: false,
                    message: validation.message,
                    sisa_alokasi: validation.sisaAlokasi
                }));
            }

            // ======================================
            // 6. MULAI TRANSAKSI DATABASE
            // ======================================

            conn = await pool.connect();

            await conn.query("BEGIN");

            // Kunci alokasi agar tidak terjadi
            // pembelian bersamaan yang melebihi batas.
            const allocationResult = await conn.query(
                `SELECT id_alokasi, jumlah_alokasi, jumlah_terpakai
                 FROM alokasi_pupuk
                 WHERE id_petani = $1
                   AND id_kios = $2
                   AND id_produk = $3
                 FOR UPDATE`,
                [
                    data.id_petani,
                    data.id_kios,
                    data.id_produk
                ]
            );

            if (allocationResult.rows.length === 0) {
                throw new Error("Data alokasi tidak ditemukan.");
            }

            const allocation = allocationResult.rows[0];

            const remainingAllocation =
                allocation.jumlah_alokasi - allocation.jumlah_terpakai;

            if (data.jumlah > remainingAllocation) {
                throw new Error(
                    "Jumlah pembelian melebihi sisa alokasi."
                );
            }

            // Kunci stok di kios.
            const stockResult = await conn.query(
                `SELECT id_stok, jumlah_stok
                 FROM stok_pupuk
                 WHERE id_produk = $1
                   AND id_kios = $2
                 FOR UPDATE`,
                [
                    data.id_produk,
                    data.id_kios
                ]
            );

            if (stockResult.rows.length === 0) {
                throw new Error("Stok pupuk di kios tidak ditemukan.");
            }

            const stock = stockResult.rows[0];

            if (stock.jumlah_stok < data.jumlah) {
                throw new Error("Stok pupuk tidak mencukupi.");
            }

            // ======================================
            // 7. HITUNG TOTAL TRANSAKSI
            // ======================================

            const subtotal = data.jumlah * data.harga_satuan;

            // ======================================
            // 8. SIMPAN TRANSAKSI
            // ======================================

            const transactionResult = await conn.query(
                `INSERT INTO transaksi
                 (id_kios, id_petani, total_harga, status)
                 VALUES ($1, $2, $3, $4)
                 RETURNING id_transaksi, tanggal_transaksi`,
                [
                    data.id_kios,
                    data.id_petani,
                    subtotal,
                    "berhasil"
                ]
            );

            const transaction = transactionResult.rows[0];

            // Simpan detail transaksi.
            await conn.query(
                `INSERT INTO detail_transaksi
                 (id_transaksi, id_produk, jumlah, harga_satuan, subtotal)
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    transaction.id_transaksi,
                    data.id_produk,
                    data.jumlah,
                    data.harga_satuan,
                    subtotal
                ]
            );

            // ======================================
            // 9. KURANGI STOK DAN ALOKASI
            // ======================================

            await conn.query(
                `UPDATE stok_pupuk
                 SET jumlah_stok = jumlah_stok - $1
                 WHERE id_stok = $2`,
                [
                    data.jumlah,
                    stock.id_stok
                ]
            );

            await conn.query(
                `UPDATE alokasi_pupuk
                 SET jumlah_terpakai = jumlah_terpakai + $1
                 WHERE id_alokasi = $2`,
                [
                    data.jumlah,
                    allocation.id_alokasi
                ]
            );

            // ======================================
            // 10. COMMIT DATABASE
            // ======================================

            await conn.query("COMMIT");
            committed = true;

            // ======================================
            // 11. KIRIM EVENT KE RABBITMQ
            // ======================================

            const eventData = {
                event: "transaksi.berhasil",
                id_transaksi: transaction.id_transaksi,
                id_petani: data.id_petani,
                id_kios: data.id_kios,
                id_produk: data.id_produk,
                jumlah: data.jumlah,
                harga_satuan: data.harga_satuan,
                subtotal: subtotal,
                tanggal_transaksi: transaction.tanggal_transaksi
            };

            let eventPublished = false;

            try {
                eventPublished = publishEvent(
                    "transaksi.berhasil",
                    eventData
                );
            } catch (eventError) {
                console.error(
                    "Pengiriman event gagal:",
                    eventError.message
                );
            }

            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: "Transaksi berhasil disimpan.",
                data: eventData,
                event_published: eventPublished
            }));

        } catch (error) {
            console.error("Transaksi gagal:", error.message);

            if (conn && !committed) {
                await conn.query("ROLLBACK").catch(console.error);
            }

            res.writeHead(400);
            res.end(JSON.stringify({
                success: false,
                message: error.message
            }));

        } finally {
            if (conn) {
                conn.release();
            }
        }
    });
});

// ======================================
// 12. JALANKAN SALES SERVICE
// ======================================

async function startServer() {
    try {
        await connectRabbitMQ();

        server.listen(3001, () => {
            console.log("Sales Service berjalan di port 3001...");
            console.log("gRPC client mengarah ke localhost:50051");
            console.log("RabbitMQ Publisher siap digunakan.");
        });

    } catch (error) {
        console.error(
            "Sales Service gagal dijalankan:",
            error.message
        );

        process.exit(1);
    }
}

startServer();
