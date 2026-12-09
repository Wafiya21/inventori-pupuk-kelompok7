
const amqp = require("amqplib");
const path = require("path");
const dotenv = require("dotenv");

// Mengambil konfigurasi RabbitMQ dari sales-service/.env
dotenv.config({
    path: path.resolve(__dirname, "../sales-service/.env")
});

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const EXCHANGE = process.env.RABBITMQ_EXCHANGE;
const QUEUE = "reporting_queue";

async function startReportingConsumer() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();

        await channel.assertExchange(EXCHANGE, "topic", {
            durable: true
        });

        await channel.assertQueue(QUEUE, {
            durable: true
        });

        await channel.bindQueue(
            QUEUE,
            EXCHANGE,
            "transaksi.berhasil"
        );

        console.log("Reporting Service terhubung ke RabbitMQ.");
        console.log("Menunggu event transaksi...");

        channel.consume(QUEUE, (message) => {
            if (message !== null) {
                try {
                    const event = JSON.parse(
                        message.content.toString()
                    );

                    console.log("\n=== LAPORAN TRANSAKSI ===");
                    console.log("ID Transaksi:", event.id_transaksi);
                    console.log("ID Petani:", event.id_petani);
                    console.log("ID Kios:", event.id_kios);
                    console.log("ID Produk:", event.id_produk);
                    console.log("Jumlah:", event.jumlah, "kg");
                    console.log("Subtotal: Rp", event.subtotal);

                    console.log("Laporan berhasil diperbarui.");

                    channel.ack(message);

                } catch (error) {
                    console.error(
                        "Gagal memproses laporan:",
                        error.message
                    );

                    channel.nack(message, false, false);
                }
            }
        });

    } catch (error) {
        console.error(
            "Reporting Consumer gagal:",
            error.message
        );

        process.exit(1);
    }
}

startReportingConsumer();
