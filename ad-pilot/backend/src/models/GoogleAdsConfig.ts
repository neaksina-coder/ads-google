import { Schema, model, Document, Types } from 'mongoose';

export interface IGoogleAdsConfig extends Document {
  userId: Types.ObjectId;
  managerCustomerId: string;
  testCustomerId?: string;
  developerTokenStatus: 'test' | 'explorer' | 'basic' | 'standard';
  testModeEnabled: boolean;
  createdAt: Date;
}

const GoogleAdsConfigSchema = new Schema<IGoogleAdsConfig>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    managerCustomerId: { type: String, required: true },
    testCustomerId: { type: String },
    developerTokenStatus: {
      type: String,
      enum: ['test', 'explorer', 'basic', 'standard'],
      default: 'test',
    },
    testModeEnabled: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default model<IGoogleAdsConfig>('GoogleAdsConfig', GoogleAdsConfigSchema);
