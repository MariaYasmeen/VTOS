import mongoose from 'mongoose';

// Garment metadata including overlay hints for alignment and layering.
const GarmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    category: { type: String, enum: ['kameez', 'shalwar', 'dupatta', 'waistcoat', 'full_suit'], required: true },
    sku: { type: String, unique: true },
    colors: [{ type: String }],
    sizes: [{ type: String }],
    imageUrl: { type: String, required: true },
    overlay: {
      layer: { type: Number, default: 0 },
      anchors: {
        shoulders: [{ x: Number, y: Number }],
        waist: [{ x: Number, y: Number }],
      },
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Garment', GarmentSchema);