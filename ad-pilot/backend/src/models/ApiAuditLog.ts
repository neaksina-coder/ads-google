import { Schema, model, Document, Types } from 'mongoose';

export type AuditLogStatus = 'SUCCESS' | 'FAILED';
export type AuditLogMode = 'TEST' | 'PRODUCTION';

export interface IApiAuditLog extends Document {
  userId: Types.ObjectId;
  userEmail?: string;
  action: 'CREATE_CUSTOMER_CLIENT' | string;
  apiMethod: string;
  mode: AuditLogMode;
  loginCustomerId: string;
  managerCustomerId: string;
  requestPayload: Record<string, unknown>;
  responsePayload?: Record<string, unknown>;
  createdCustomerId?: string;
  resourceName?: string;
  status: AuditLogStatus;
  errorCode?: string;
  errorMessage?: string;
  createdAt: Date;
}

const ApiAuditLogSchema = new Schema<IApiAuditLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userEmail: { type: String },
    action: { type: String, required: true, index: true },
    apiMethod: { type: String, required: true },
    mode: { type: String, enum: ['TEST', 'PRODUCTION'], default: 'TEST', required: true },
    loginCustomerId: { type: String, required: true },
    managerCustomerId: { type: String, required: true },
    requestPayload: { type: Schema.Types.Mixed, required: true },
    responsePayload: { type: Schema.Types.Mixed },
    createdCustomerId: { type: String, index: true },
    resourceName: { type: String },
    status: { type: String, enum: ['SUCCESS', 'FAILED'], required: true, index: true },
    errorCode: { type: String },
    errorMessage: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Compound indexes for efficient querying
ApiAuditLogSchema.index({ userId: 1, action: 1, createdAt: -1 });
ApiAuditLogSchema.index({ action: 1, status: 1, createdAt: -1 });
ApiAuditLogSchema.index({ managerCustomerId: 1, createdAt: -1 });

export default model<IApiAuditLog>('ApiAuditLog', ApiAuditLogSchema);
