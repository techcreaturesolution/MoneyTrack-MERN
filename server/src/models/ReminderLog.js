import mongoose from 'mongoose';

const reminderLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    email: { type: String, required: true },
    type: {
      type: String,
      enum: ['pending_reminder', 'completion_before_10pm', 'test_email'],
      required: true,
    },
    dateKey: { type: String, required: true }, // IST YYYY-MM-DD
    subject: { type: String, required: true },
    bodyText: { type: String, required: true },
    status: { type: String, enum: ['sent', 'dev_preview', 'failed'], required: true },
    error: { type: String, default: '' },
  },
  { timestamps: true }
);

reminderLogSchema.index({ userId: 1, type: 1, dateKey: 1 });

export const ReminderLog = mongoose.model('ReminderLog', reminderLogSchema);
