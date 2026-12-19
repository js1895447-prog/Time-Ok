import mongoose from 'mongoose';

const { Schema } = mongoose;

const ImageSchema = new Schema({ url: String, publicId: { type: String, default: '' } }, { _id: false });

// Single document (key = "site") holding every owner-editable business detail.
const SettingSchema = new Schema(
  {
    key: { type: String, default: 'site', unique: true },
    businessName: String,
    tagline: String,
    heroHeading: String,
    heroDescription: String,
    footerText: String,
    promotionalText: String,
    homepageSections: [{ type: String }],
    whatsappNumber: String, // digits only, with country code e.g. 919876543210
    phone: String,
    email: String,
    address: String,
    currency: String,
    foundedYear: Number,
    aboutText: String,
    heroImage: { type: ImageSchema, default: null },
    aboutImage: { type: ImageSchema, default: null },
    social: {
      instagram: String,
      facebook: String,
      pinterest: String,
      youtube: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Setting || mongoose.model('Setting', SettingSchema);
