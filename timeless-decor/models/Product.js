import mongoose from 'mongoose';
import './Category.js';

const { Schema } = mongoose;

const ImageSchema = new Schema(
  { url: { type: String, required: true }, publicId: { type: String, default: '' } },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, index: true },
    modelNumber: { type: String, default: '', trim: true, maxlength: 60, index: true },
    shortDescription: { type: String, default: '', maxlength: 200 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    price: { type: Number, default: null, min: 0 },
    cost: { type: Number, default: null, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0, max: 1000000 },
    status: { type: String, enum: ['active', 'draft', 'archived'], default: 'active', index: true },
    seoTitle: { type: String, default: '', maxlength: 120 },
    seoDescription: { type: String, default: '', maxlength: 300 },
    available: { type: Boolean, default: true, index: true },
    images: { type: [ImageSchema], default: [] },
    specifications: {
      type: [new Schema({ label: String, value: String }, { _id: false })],
      default: [],
    },
    colors: { type: [String], default: [] },
    sizes: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    bestseller: { type: Boolean, default: false, index: true },
    trending: { type: Boolean, default: false, index: true },
    views: { type: Number, default: 0, min: 0, index: true },
  },
  { timestamps: true }
);

ProductSchema.index({ createdAt: -1 });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
