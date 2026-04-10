
import express from 'express';
import Inbox from '../models/inbox.js';
import axios from 'axios';
import { publishToQueue } from '../common/queue.js';
const app = express();
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));
app.post('/webhook', async (req, res) => {
  try {
    const payload = req.body;

    if (!payload.transactions) {
      return res.status(400).send('Invalid payload');
    }

    // ✅ Always save to DB (no queue dependency)
    await Inbox.create({ payload });

    res.send({ status: 'accepted (stored safely)' });

  } catch (err) {
    console.error(err);
    res.status(500).send('Error');
  }
});
// dynamic generate the dummy transaction for testing purpose
function generateData() {
  const transactions = [];
  console.log("inside the generate data check");
  for (let i = 1; i <= 3000; i++) {
    transactions.push({
      id: `txn_${i <= 2000 ? i : Math.floor(Math.random() * 2000)}`,
      accountId: `A${i % 10}`,
      amount: Math.floor(Math.random() * 1000),
      type: i % 2 === 0 ? 'credit' : 'debit'
    });
  }

  return { transactions };
}
const sendWebhook = async (payload) => {
  try {
    const response = await axios.post(
      'http://localhost:3000/webhook',
      payload,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('Response:', response.data);
    return response.data;

  } catch (error) {
    console.error(
      'Error calling webhook:',
      error.response?.data || error.message
    );
  }
};
async function runTest() {
  const payload = generateData();
  await sendWebhook(payload);
}
async function processInbox() {
  const records = await Inbox.find({ status: 'PENDING' }).limit(50);

  for (const record of records) {
    try {
      await publishToQueue('transactions_queue', record.payload);

      await Inbox.updateOne(
        { _id: record._id },
        { status: 'QUEUED' }
      );

    } catch (err) {
      console.error('Queue failed, will retry later');
    }
  }
}

// ✅ Run every 5 sec
setInterval(processInbox, 5000);
// runTest();
app.listen(3000, () => console.log('Webhook service running on port 3000'));
