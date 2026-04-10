import mongoose, { Schema } from 'mongoose';

const schema = new Schema({
  transactionId: { type: String, unique: true },
  accountId: String,
  amount: Number,
  type: String,
  details: Schema.Types.Mixed
});

export default mongoose.model('Transaction', schema);