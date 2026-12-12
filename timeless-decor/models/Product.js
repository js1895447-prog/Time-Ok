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
    shortDescription: { type: String, default: '', maxlength: 200 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    price: { type: Number, default: null, min: 0 },
    images: { type: [ImageSchema], default: [] },
    specifications: {
      type: [new Schema({ label: String, value: String }, { _id: false })],
      default: [],
    },
    colors: { type: [String], default: [] },
    sizes: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

ProductSchema.index({ createdAt: -1 });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
