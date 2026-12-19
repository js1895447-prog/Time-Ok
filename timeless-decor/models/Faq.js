import mongoose from 'mongoose';

const { Schema } = mongoose;

const FaqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 240 },
    answer: { type: String, required: true, trim: true, maxlength: 2000 },
    order: { type: Number, default: 0, index: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

FaqSchema.index({ order: 1, createdAt: 1 });

export default mongoose.models.Faq || mongoose.model('Faq', FaqSchema);
