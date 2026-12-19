import mongoose from 'mongoose';

const { Schema } = mongoose;

const SaleSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    enquiry: { type: Schema.Types.ObjectId, ref: 'Enquiry', default: null, index: true },
    customerName: { type: String, trim: true, maxlength: 100, default: '' },
    customerEmail: { type: String, trim: true, lowercase: true, maxlength: 120, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    unitCost: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'paid', index: true },
    soldAt: { type: Date, required: true, index: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'Admin', required: true },
  },
  { timestamps: true }
);

SaleSchema.index({ soldAt: -1 });

export default mongoose.models.Sale || mongoose.model('Sale', SaleSchema);
