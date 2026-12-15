import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const guardrailsSchema = new mongoose.Schema(
  {
    maxDiscount: { type: Number, default: 25, min: 0, max: 100 },
    minMarginFloor: { type: Number, default: 18.5, min: 0, max: 100 },
    maxAutoPOSpend: { type: Number, default: 50000, min: 0 },
    whatsappAlerts: { type: Boolean, default: true },
    dailyEmailDigest: { type: Boolean, default: true },
    lowStockGuardrail: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['seller', 'admin'],
      default: 'seller',
    },
    businessName: {
      type: String,
      default: "My E-Commerce Store",
      trim: true,
    },
    gstin: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi', 'kn'],
      default: 'en',
    },
    primaryChannel: {
      type: String,
      default: 'Amazon, Flipkart & Meesho',
    },
    hubLocation: {
      type: String,
      default: 'Bhiwandi Super-Hub MH-1',
    },
    guardrails: {
      type: guardrailsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.models.User || mongoose.model('User', userSchema);
