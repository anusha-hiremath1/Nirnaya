import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    nameHi: {
      type: String,
      default: '',
      trim: true,
    },
    nameKn: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    basePrice: {
      type: Number,
      required: [true, 'Base MRP price is required'],
      min: [0, 'Base price cannot be negative'],
    },
    price: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    costPrice: {
      type: Number,
      required: [true, 'Cost price is required'],
      min: [0, 'Cost price cannot be negative'],
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    reorderLevel: {
      type: Number,
      default: 20,
      min: 0,
    },
    leadTimeDays: {
      type: Number,
      default: 4,
      min: 1,
    },
    image: {
      type: String,
      default: '',
    },
    primaryReturnReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.index({ user: 1, sku: 1 }, { unique: true });

productSchema.virtual('sellingPrice').get(function () {
  return this.price;
});

productSchema.virtual('stockQuantity').get(function () {
  return this.stock;
});

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
