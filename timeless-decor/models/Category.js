import mongoose from 'mongoose';

const { Schema } = mongoose;

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '', maxlength: 300 },
    // "clocks" categories appear under Wall Clocks, "decor" under Wall Decor in the navigation
    group: { type: String, enum: ['clocks', 'decor'], default: 'decor', index: true },
    image: {
      type: new Schema({ url: String, publicId: { type: String, default: '' } }, { _id: false }),
      default: null,
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
