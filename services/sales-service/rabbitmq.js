
const amqp = require("amqplib");
require("dotenv").config();

let connection;
let channel;

async function connectRabbitMQ() {
    try {
        connection = await amqp.connect(
            process.env.RABBITMQ_URL
        );

        channel = await connection.createChannel();

        await channel.assertExchange(
            process.env.RABBITMQ_EXCHANGE,
            "topic",
            { durable: true }
        );

        console.log("Berhasil terhubung ke RabbitMQ.");
        console.log("Exchange:", process.env.RABBITMQ_EXCHANGE);

        return channel;

    } catch (error) {
        console.error("Koneksi RabbitMQ gagal:", error.message);
        throw error;
    }
}

function publishEvent(routingKey, data) {
    if (!channel) {
        throw new Error("RabbitMQ belum terhubung.");
    }

    const message = Buffer.from(JSON.stringify(data));

    return channel.publish(
        process.env.RABBITMQ_EXCHANGE,
        routingKey,
        message,
        { persistent: true }
    );
}

module.exports = {
    connectRabbitMQ,
    publishEvent
};
