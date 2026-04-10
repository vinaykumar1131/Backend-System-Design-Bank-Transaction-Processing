
import { consumeQueue } from '../common/queue.js';
import connectDB from '../common/db.js';
import Transaction from '../models/transaction.js';
import Ledger from '../models/ledger.js';
import Bottleneck from 'bottleneck';
connectDB();
const limiter = new Bottleneck({
  minTime: 20 // 1000ms / 50 = 20ms per request
});

const fetchTransactionDetails = limiter.wrap(async (txnId) => {
  try {
    console.log('Fetching details for:', txnId);

    const response = await fetch(`http://localhost:4000/data`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // optional auth
        'Authorization': `Bearer YOUR_API_KEY`
      }
    });

    if (!response.ok) {
      throw new Error(`API failed with status ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('External API error:', error.message);

    // fallback return (important for system stability)
    return {
      extraInfo: null,
      error: true
    };
  }
});

const fetchDataWithOut = async (txnId) => {
  try {
    console.log('Fetching details for:', txnId);

    const response = await fetch(`http://localhost:4000/data`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // optional auth
        'Authorization': `Bearer YOUR_API_KEY`
      }
    });

    if (!response.ok) {
      throw new Error(`API failed with status ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('External API error:', error.message);

    // fallback return (important for system stability)
    return {
      extraInfo: null,
      error: true
    };
  }
}

consumeQueue('transactions_queue', async (data) => {
  const transactions = data.transactions;


  await Promise.all(
    transactions.map(async (txn) => {
      try {
        const accountId = txn.accountId || data.accountId;

        // Step 1: Check duplicate BEFORE API call
        const existing = await Transaction.findOne({
          transactionId: txn.id
        });

        if (existing) {
          console.log(`Duplicate skipped (no API call): ${txn.id}`);
          return;
        }


        const details = await fetchTransactionDetails(txn.id);


        await Transaction.create({
          transactionId: txn.id,
          accountId,
          amount: txn.amount,
          type: txn.type,
          details: details // optional extra data
        });

        const amount =
          txn.type === 'credit' ? txn.amount : -txn.amount;

        await Ledger.findOneAndUpdate(
          { accountId },
          { $inc: { balance: amount } },
          { upsert: true }
        );

      } catch (err) {
        if (err.code === 11000) {
          console.log(`Duplicate skipped: ${txn.id}`);
          return;
        }

        console.error('Error processing txn:', txn.id, err);
      }
    })
  );
});