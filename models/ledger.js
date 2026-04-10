
import { Schema, model } from 'mongoose';

const schema = new Schema({
  accountId: { type: String, unique: true },
  balance: { type: Number, default: 0 }
});

export default model('Ledger', schema);
