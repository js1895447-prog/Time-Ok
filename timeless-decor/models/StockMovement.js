import mongoose from 'mongoose';

const { Schema } = mongoose;

const StockMovementSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    change: { type: Number, required: true },
    quantityBefore: { type: Number, required: true, min: 0 },
    quantityAfter: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true, trim: true, maxlength: 240 },
    type: { type: String, enum: ['addition', 'reduction', 'adjustment', 'sale'], required: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'Admin', required: true },
  },
  { timestamps: true }
);

export default mongoose.models.StockMovement || mongoose.model('StockMovement', StockMovementSchema);
