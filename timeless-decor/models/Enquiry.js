import mongoose from 'mongoose';

const { Schema } = mongoose;

const EnquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    message: { type: String, required: true, maxlength: 2000 },
    product: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
    productName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'contacted', 'interested', 'completed', 'rejected', 'closed'],
      default: 'new',
      index: true,
    },
    adminNotes: { type: String, default: '', maxlength: 2000 },
    followUpAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

EnquirySchema.index({ createdAt: -1 });

export default mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);
