import mongoose from 'mongoose';

const actionItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    actionKey: {
      type: String,
      required: true,
    },
    title: { type: String, required: true },
    titleHi: { type: String, default: '' },
    titleKn: { type: String, default: '' },
    description: { type: String, default: '' },
    descriptionHi: { type: String, default: '' },
    descriptionKn: { type: String, default: '' },
    reason: { type: String, default: '' },
    reasonHi: { type: String, default: '' },
    reasonKn: { type: String, default: '' },
    relatedSku: { type: String, default: '' },
    relatedProductName: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['urgent', 'important', 'normal'],
      default: 'important',
    },
    expectedBenefit: { type: String, default: '' },
    expectedBenefitHi: { type: String, default: '' },
    expectedBenefitKn: { type: String, default: '' },
    category: {
      type: String,
      enum: ['stock', 'discount', 'return', 'pricing', 'marketing'],
      default: 'stock',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

actionItemSchema.index({ user: 1, actionKey: 1 }, { unique: true });

export const ActionItem = mongoose.models.ActionItem || mongoose.model('ActionItem', actionItemSchema);
