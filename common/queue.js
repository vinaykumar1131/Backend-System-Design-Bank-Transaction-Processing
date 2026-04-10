
import { connect } from 'amqplib';

let channel;

async function connectQueue() {
  const conn = await connect('amqp://localhost');
  channel = await conn.createChannel();
}

async function publishToQueue(queue, message) {
  if (!channel) await connectQueue();

  await channel.assertQueue(queue);
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)));
}

async function consumeQueue(queue, handler) {
  if (!channel) await connectQueue();

  await channel.assertQueue(queue);

  channel.consume(queue, async (msg) => {
    const data = JSON.parse(msg.content.toString());

    await handler(data);

    channel.ack(msg);
  });
}

export { publishToQueue, consumeQueue };
