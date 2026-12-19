import mongoose from 'mongoose';

const { Schema } = mongoose;

const ExpenseSchema = new Schema(
  {
    category: { type: String, required: true, trim: true, maxlength: 80, index: true },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    spentAt: { type: Date, required: true, index: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'Admin', required: true },
  },
  { timestamps: true }
);

ExpenseSchema.index({ spentAt: -1 });

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
