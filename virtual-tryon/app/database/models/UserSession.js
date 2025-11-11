import mongoose from 'mongoose';

// Session data per kiosk interaction, linking selected garments
// and (optionally) a captured image.
const UserSessionSchema = new mongoose.Schema(
  {
    kioskId: { type: String },
    capturedImageUrl: { type: String },
    selectedGarments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Garment' }],
    consentGiven: { type: Boolean, default: false },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('UserSession', UserSessionSchema);