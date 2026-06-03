import { Schema, model, Document, Types } from 'mongoose';

export interface IAccountRecord extends Document {
  userId: Types.ObjectId;
  customerId: string;
  managerCustomerId: string;
  name: string;
  currency: string;
  timezone: string;
  isTest: boolean;
  createdAt: Date;
}

const AccountRecordSchema = new Schema<IAccountRecord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    customerId: { type: String, required: true },
    managerCustomerId: { type: String, required: true },
    name: { type: String, required: true },
    currency: { type: String, required: true },
    timezone: { type: String, required: true },
    isTest: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default model<IAccountRecord>('AccountRecord', AccountRecordSchema);
