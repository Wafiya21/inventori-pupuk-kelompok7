
const URL = "http://localhost:3001/transaksi";

const transaksi = {
    id_petani: 3,
    id_kios: 2,
    id_produk: 2,
    jumlah: 2,
    harga_satuan: 3000
};

async function ujiRPC() {
    console.log("=== PENGUJIAN RPC VALIDASI ALOKASI ===");
    console.log("Petani: Andi Wijaya");
    console.log("Kios: Kios Tani Sejahtera");
    console.log("Pupuk: NPK Phonska");
    console.log("Sisa alokasi: 1 kg");
    console.log("Permintaan: 2 kg\n");

    const response = await fetch(URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(transaksi)
    });

    const hasil = await response.json();

    console.log("HTTP Status:", response.status);
    console.log("Respons:", hasil);

    if (!hasil.success) {
        console.log("\nKESIMPULAN:");
        console.log("Transaksi ditolak karena alokasi tidak mencukupi.");
        console.log("Pengujian validasi RPC berhasil.");
    } else {
        console.log("\nPERINGATAN:");
        console.log("Transaksi berhasil, periksa kembali validasi RPC.");
    }
}

ujiRPC().catch(error => {
    console.error("Pengujian gagal:", error.message);
});
