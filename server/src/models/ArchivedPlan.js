import mongoose from 'mongoose';

const archivedPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['solo', 'couple'], default: 'solo' },
    planKey: { type: String, required: true },
    planType: { type: String, required: true },
    title: { type: String, required: true },
    cause: { type: String, default: '' },
    days: { type: Number, required: true },
    targetAmount: { type: Number, required: true },
    savedAmount: { type: Number, required: true },
    completedCount: { type: Number, required: true },
    reason: { type: String, enum: ['completed', 'reset', 'deleted'], default: 'reset' },
    startedAt: { type: Date },
    archivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ArchivedPlan = mongoose.model('ArchivedPlan', archivedPlanSchema);
