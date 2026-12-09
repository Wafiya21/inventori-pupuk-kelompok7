
const amqp = require("amqplib");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
    path: path.resolve(__dirname, "../sales-service/.env")
});

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const EXCHANGE = process.env.RABBITMQ_EXCHANGE;
const QUEUE = "notification_queue";

async function startNotificationConsumer() {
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

        console.log("Notification Service terhubung ke RabbitMQ.");
        console.log("Menunggu event transaksi...");

        channel.consume(QUEUE, (message) => {
            if (message !== null) {
                try {
                    const event = JSON.parse(
                        message.content.toString()
                    );

                    console.log("\n=== NOTIFIKASI TRANSAKSI ===");
                    console.log(
                        "Transaksi:",
                        event.id_transaksi
                    );
                    console.log(
                        "Petani:",
                        event.id_petani
                    );
                    console.log(
                        "Jumlah pembelian:",
                        event.jumlah,
                        "kg"
                    );

                    console.log(
                        "Notifikasi: Transaksi pupuk berhasil diproses."
                    );

                    channel.ack(message);

                } catch (error) {
                    console.error(
                        "Gagal memproses notifikasi:",
                        error.message
                    );

                    channel.nack(message, false, false);
                }
            }
        });

    } catch (error) {
        console.error(
            "Notification Consumer gagal:",
            error.message
        );

        process.exit(1);
    }
}

startNotificationConsumer();
