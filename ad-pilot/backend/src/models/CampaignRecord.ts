import { Schema, model, Document, Types } from 'mongoose';

export interface ICampaignRecord extends Document {
  userId: Types.ObjectId;
  userEmail: string;
  customerId: string;
  campaignId: string;
  resourceName: string;
  campaignName: string;
  status: string;
  googleAdsStatus: string;
  isDeleted: boolean;
  startDate?: string;
  endDate?: string;
  advertisingChannelType: string;
  budgetResourceName: string;
  budgetAmountMicros?: number;
  bidStrategyType?: string;
  targetCpcMicros?: number;
  createdAt: Date;
  updatedAt: Date;
}

const CampaignRecordSchema = new Schema<ICampaignRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userEmail: { type: String, required: true },
    customerId: { type: String, required: true },
    campaignId: { type: String, required: true },
    resourceName: { type: String, required: true },
    campaignName: { type: String, required: true },
    status: { type: String, required: true },
    googleAdsStatus: { type: String, default: '' },
    isDeleted: { type: Boolean, default: false, index: true },
    startDate: { type: String },
    endDate: { type: String },
    advertisingChannelType: { type: String, required: true },
    budgetResourceName: { type: String, default: '' },
    budgetAmountMicros: { type: Number, default: 0 },
    bidStrategyType: { type: String, default: '' },
    targetCpcMicros: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CampaignRecordSchema.index({ userId: 1, customerId: 1 });
CampaignRecordSchema.index({ userId: 1, isDeleted: 1, updatedAt: -1 });
CampaignRecordSchema.index({ campaignId: 1 }, { unique: true });

export default model<ICampaignRecord>('CampaignRecord', CampaignRecordSchema);
