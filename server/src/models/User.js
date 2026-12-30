import mongoose from 'mongoose';

const reminderSettingsSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    reminderTimeIST: { type: String, default: '21:00' }, // HH:mm in IST (on or before 22:00)
    deadlineTimeIST: { type: String, default: '22:00' }, // 10:00 PM IST deadline
    sendCompletionConfirmation: { type: Boolean, default: true },
  },
  { _id: false }
);

const coupleProfileSchema = new mongoose.Schema(
  {
    partner1Name: { type: String, default: '', trim: true },
    partner2Name: { type: String, default: 'Partner', trim: true },
    partnerEmail: { type: String, default: '', lowercase: true, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (v) => /^[^@\s]+@(gmail\.com|googlemail\.com)$/i.test(v),
        message: 'Only Gmail accounts (@gmail.com) are allowed.',
      },
    },
    googleId: { type: String, default: '' },
    avatar: { type: String, default: '' },
    name: { type: String, default: '', trim: true },
    mobile: { type: String, default: '', trim: true },
    profileCompleted: { type: Boolean, default: false },
    language: { type: String, enum: ['hinglish', 'en', 'hi'], default: 'hinglish' },
    reminderSettings: { type: reminderSettingsSchema, default: () => ({}) },
    coupleProfile: { type: coupleProfileSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
