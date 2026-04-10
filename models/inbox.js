import mongoose, { Schema } from 'mongoose';

const inboxSchema = new Schema({
    payload: Schema.Types.Mixed,
    status: {
        type: String,
        enum: ['PENDING', 'QUEUED', 'FAILED'],
        default: 'PENDING'
    }
}, { timestamps: true });

export default mongoose.model('Inbox', inboxSchema);