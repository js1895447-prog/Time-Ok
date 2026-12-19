import mongoose from 'mongoose';

const { Schema } = mongoose;

const AdminActivitySchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    action: { type: String, required: true, maxlength: 120 },
    targetType: { type: String, default: '', maxlength: 60 },
    targetId: { type: String, default: '', maxlength: 80 },
    details: { type: String, default: '', maxlength: 300 },
  },
  { timestamps: true }
);

export default mongoose.models.AdminActivity || mongoose.model('AdminActivity', AdminActivitySchema);
