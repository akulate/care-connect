import mongoose, { Schema, Document } from 'mongoose';

export interface IDrugVerificationResult extends Document {
  drugName: string;
  batchNumber?: string;
  isAuthentic: boolean;
  confidence: number;
  verificationStatus: 'authentic' | 'suspicious' | 'counterfeit' | 'unknown';
  warningMessage?: string;
  source: 'ml' | 'rule-based';
  imageUrl?: string;
  details?: {
    manufacturer?: string;
    expiryDate?: Date;
    productionDate?: Date;
  };
  verifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const drugVerificationSchema = new Schema<IDrugVerificationResult>(
  {
    drugName: { type: String, required: true },
    batchNumber: { type: String },
    isAuthentic: { type: Boolean, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    verificationStatus: { 
      type: String, 
      enum: ['authentic', 'suspicious', 'counterfeit', 'unknown'], 
      required: true 
    },
    warningMessage: { type: String },
    source: { type: String, enum: ['ml', 'rule-based'], required: true },
    imageUrl: { type: String },
    details: {
      manufacturer: { type: String },
      expiryDate: { type: Date },
      productionDate: { type: Date },
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const DrugVerificationResult = mongoose.model<IDrugVerificationResult>(
  'DrugVerificationResult', 
  drugVerificationSchema
);