import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderNumber: {
      type: String,
      required: [true, 'Order number is required'],
      trim: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    costPrice: {
      type: Number,
      required: [true, 'Cost price snapshot is required'],
      min: [0, 'Cost price cannot be negative'],
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    shippingCost: {
      type: Number,
      default: 75,
      min: 0,
    },
    marketplaceFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    channel: {
      type: String,
      required: [true, 'Sales channel is required'],
      enum: ['Amazon', 'Flipkart', 'Meesho', 'Direct'],
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Returned', 'RTO', 'Cancelled'],
      default: 'Delivered',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['Prepaid', 'COD'],
      default: 'Prepaid',
    },
    customerName: {
      type: String,
      default: 'Customer',
      trim: true,
    },
    customerCity: {
      type: String,
      default: 'Bengaluru, Karnataka',
      trim: true,
    },
    customerPincode: {
      type: String,
      default: '560001',
      trim: true,
    },
    isRepeatCustomer: {
      type: Boolean,
      default: false,
    },
    whatsappVerified: {
      type: Boolean,
      default: false,
    },
    returnReason: {
      type: String,
      default: '',
      trim: true,
    },
    orderDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ user: 1, orderNumber: 1 }, { unique: true });
orderSchema.index({ user: 1, orderDate: -1 });
orderSchema.index({ user: 1, channel: 1, status: 1 });

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
