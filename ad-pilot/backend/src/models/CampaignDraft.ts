import { Schema, model, Document, Types } from 'mongoose';

export interface ICampaignDraft extends Document {
  userId: Types.ObjectId;
  customerId: string;
  draftPayload: Record<string, unknown>;
  status: 'draft' | 'submitted' | 'failed';
  googleCampaignId?: string;
  createdAt: Date;
}

const CampaignDraftSchema = new Schema<ICampaignDraft>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    customerId: { type: String, required: true },
    draftPayload: { type: Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['draft', 'submitted', 'failed'], default: 'draft' },
    googleCampaignId: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default model<ICampaignDraft>('CampaignDraft', CampaignDraftSchema);
