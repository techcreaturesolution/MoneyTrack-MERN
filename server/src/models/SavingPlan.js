import mongoose from 'mongoose';

const checkedTileSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    amount: { type: Number, required: true },
    expression: { type: String, default: '' },
    dateKey: { type: String, required: true }, // YYYY-MM-DD in IST
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
    savedBy: { type: String, enum: ['self', 'partner1', 'partner2', 'both'], default: 'self' },
    logId: { type: mongoose.Schema.Types.ObjectId, ref: 'SavingLog' },
  },
  { _id: false }
);

const noSpendEntrySchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    note: { type: String, default: '' },
    dateKey: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    savedBy: { type: String, enum: ['self', 'partner1', 'partner2', 'both'], default: 'self' },
    logId: { type: mongoose.Schema.Types.ObjectId, ref: 'SavingLog' },
  },
  { _id: true }
);

const savingPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['solo', 'couple'], default: 'solo', index: true },
    priority: { type: Number, default: 100 },
    planKey: { type: String, required: true }, // e.g., 'daily_10', 'couple_range_step', 'custom_173...'
    planType: {
      type: String,
      required: true,
      enum: [
        'daily_10',
        'daily_20',
        'random_mul',
        'lakh_1',
        'lakh_2',
        'lakh_5',
        'range_step',
        'weekly_52',
        'no_spend',
        'custom',
      ],
    },
    title: { type: String, required: true, trim: true },
    cause: { type: String, default: '', trim: true },
    days: { type: Number, required: true, default: 365 },
    targetAmount: { type: Number, required: true, default: 0 },
    params: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    isCustom: { type: Boolean, default: false },
    checkedTiles: { type: [checkedTileSchema], default: () => [] },
    noSpendEntries: { type: [noSpendEntrySchema], default: () => [] },
  },
  { timestamps: true }
);

savingPlanSchema.index({ userId: 1, planKey: 1 }, { unique: true });

export const SavingPlan = mongoose.model('SavingPlan', savingPlanSchema);
