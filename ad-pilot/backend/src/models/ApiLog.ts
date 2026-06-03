import { Schema, model, Document, Types } from 'mongoose';

export interface IApiLog extends Document {
  userId: Types.ObjectId;
  customerId: string;
  actionType: string;
  service: string;
  method: string;
  requestSummary: string;
  responseStatus: number;
  responseMessage: string;
  googleRequestId?: string;
  createdAt: Date;
}

const ApiLogSchema = new Schema<IApiLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    customerId: { type: String, required: true },
    actionType: { type: String, required: true },
    service: { type: String, required: true },
    method: { type: String, required: true },
    requestSummary: { type: String, required: true },
    responseStatus: { type: Number, required: true },
    responseMessage: { type: String, default: '' },
    googleRequestId: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ApiLogSchema.index({ userId: 1, createdAt: -1 });

export default model<IApiLog>('ApiLog', ApiLogSchema);
