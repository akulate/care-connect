import mongoose, { Schema, Document } from 'mongoose';

export interface ITriageResult extends Document {
  patientId: mongoose.Types.ObjectId;
  patientName: string;
  urgencyLevel: 1 | 2 | 3 | 4 | 5;
  category: 'Emergency' | 'High' | 'Medium' | 'Low' | 'Normal';
  explanation: string;
  confidence: number;
  source: 'ml' | 'rule-based';
  symptoms: string;
  vitals?: {
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    oxygenSaturation?: number;
  };
  recommendedAction?: string;
  createdAt: Date;
}

const triageResultSchema = new Schema<ITriageResult>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    patientName: { type: String, required: true },
    urgencyLevel: { type: Number, enum: [1, 2, 3, 4, 5], required: true },
    category: { type: String, enum: ['Emergency', 'High', 'Medium', 'Low', 'Normal'], required: true },
    explanation: { type: String, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    source: { type: String, enum: ['ml', 'rule-based'], required: true },
    symptoms: { type: String, required: true },
    vitals: {
      bloodPressure: { type: String },
      heartRate: { type: Number },
      temperature: { type: Number },
      oxygenSaturation: { type: Number },
    },
    recommendedAction: { type: String },
  },
  { timestamps: true }
);

// Index for sorting by urgency and recency
triageResultSchema.index({ urgencyLevel: 1, createdAt: -1 });

export const TriageResult = mongoose.model<ITriageResult>('TriageResult', triageResultSchema);