import mongoose from 'mongoose';

const savingLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['solo', 'couple'], default: 'solo' },
    savedBy: { type: String, enum: ['self', 'partner1', 'partner2', 'both'], default: 'self' },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'SavingPlan', required: true },
    planKey: { type: String, required: true },
    planType: { type: String, required: true },
    planTitle: { type: String, required: true },
    tileIndex: { type: Number, default: -1 },
    amount: { type: Number, required: true },
    expression: { type: String, default: '' },
    note: { type: String, default: '' },
    dateKey: { type: String, required: true, index: true }, // IST YYYY-MM-DD
    savedOnOrBefore10PM: { type: Boolean, default: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

savingLogSchema.index({ userId: 1, dateKey: -1 });

export const SavingLog = mongoose.model('SavingLog', savingLogSchema);
