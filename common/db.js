
import { connect } from 'mongoose';

async function connectDB() {
  await connect('mongodb://localhost:27017/ledger');
  console.log('MongoDB connected');
}

export default connectDB;
