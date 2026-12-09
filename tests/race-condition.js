
const URL = "http://localhost:3001/transaksi";

const transaksiA = {
    id_petani: 1,
    id_kios: 1,
    id_produk: 2,
    jumlah: 3,
    harga_satuan: 3000
};

const transaksiB = {
    id_petani: 1,
    id_kios: 1,
    id_produk: 2,
    jumlah: 3,
    harga_satuan: 3000
};

async function kirimTransaksi(nama, data) {
    const response = await fetch(URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const hasil = await response.json();

    return {
        nama,
        status: response.status,
        hasil
    };
}

async function ujiRaceCondition() {
    console.log("=== PENGUJIAN RACE CONDITION ===");
    console.log("Petani: Budi Santoso");
    console.log("Kios: Kios Tani Makmur");
    console.log("Produk: Pupuk NPK Phonska");
    console.log("Mengirim dua transaksi secara bersamaan...");
    console.log("Transaksi A: 3 kg");
    console.log("Transaksi B: 3 kg");
    console.log("Total permintaan: 6 kg");
    console.log("Sisa alokasi awal: 4 kg\n");

    const hasil = await Promise.all([
        kirimTransaksi("Transaksi A", transaksiA),
        kirimTransaksi("Transaksi B", transaksiB)
    ]);

    hasil.forEach((item) => {
        console.log(`\n${item.nama}`);
        console.log("HTTP Status:", item.status);
        console.log("Respons:", item.hasil);
    });

    const berhasil = hasil.filter(
        item => item.hasil.success === true
    ).length;

    const ditolak = hasil.filter(
        item => item.hasil.success === false
    ).length;

    console.log("\n=== KESIMPULAN ===");
    console.log("Transaksi berhasil:", berhasil);
    console.log("Transaksi ditolak:", ditolak);
}

ujiRaceCondition().catch(error => {
    console.error("Pengujian gagal:", error.message);
});
