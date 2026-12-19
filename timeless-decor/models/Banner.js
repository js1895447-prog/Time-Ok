import mongoose from 'mongoose';

const { Schema } = mongoose;

const BannerSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 300 },
    image: { url: { type: String, required: true }, publicId: { type: String, default: '' } },
    href: { type: String, default: '', trim: true, maxlength: 300 },
    active: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
    placement: { type: String, enum: ['homepage', 'collection'], default: 'homepage' },
  },
  { timestamps: true }
);

export default mongoose.models.Banner || mongoose.model('Banner', BannerSchema);
